using Microsoft.EntityFrameworkCore;
using Staylio.Core.Entities;
using Staylio.Core.Enums;
using Staylio.Core.Interfaces;
using Staylio.Infrastructure.Data;

namespace Staylio.Infrastructure.Services;

public class RoomService : IRoomService
{
    private readonly ApplicationDbContext _context;
    private readonly INotificationService _notificationService;

    public RoomService(ApplicationDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<IEnumerable<Room>> GetAllRoomsAsync()
    {
        return await _context.Rooms
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<IEnumerable<Room>> GetAvailableRoomsAsync(DateTime checkIn, DateTime checkOut)
    {
        var bookedRoomIds = await _context.Bookings
            .Where(b => b.Status != BookingStatus.Cancelled &&
                       ((b.CheckIn <= checkIn && b.CheckOut > checkIn) ||
                        (b.CheckIn < checkOut && b.CheckOut >= checkOut) ||
                        (b.CheckIn >= checkIn && b.CheckOut <= checkOut)))
            .Select(b => b.RoomId)
            .Distinct()
            .ToListAsync();

        return await _context.Rooms
            .Where(r => r.Status == RoomStatus.Available && !bookedRoomIds.Contains(r.Id))
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Room?> GetRoomByIdAsync(Guid id)
    {
        return await _context.Rooms
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id);
    }

    public async Task<Room?> GetRoomByNumberAsync(string roomNumber)
    {
        return await _context.Rooms
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.RoomNumber == roomNumber);
    }

    public async Task<Room> CreateRoomAsync(Room room)
    {
        room.Id = Guid.NewGuid();
        room.CreatedAt = DateTime.UtcNow;
        room.UpdatedAt = DateTime.UtcNow;
        room.LastCleaned = DateTime.UtcNow;

        _context.Rooms.Add(room);
        await _context.SaveChangesAsync();
        return room;
    }

    public async Task<Room> UpdateRoomAsync(Room room)
    {
        room.UpdatedAt = DateTime.UtcNow;
        _context.Rooms.Update(room);
        await _context.SaveChangesAsync();
        return room;
    }

    public async Task<bool> DeleteRoomAsync(Guid id)
    {
        var room = await _context.Rooms.FindAsync(id);
        if (room == null)
            return false;

        _context.Rooms.Remove(room);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> IsRoomAvailableAsync(Guid roomId, DateTime checkIn, DateTime checkOut)
    {
        var room = await GetRoomByIdAsync(roomId);
        if (room == null || room.Status != RoomStatus.Available)
            return false;

        var hasBookings = await _context.Bookings
            .AnyAsync(b => b.RoomId == roomId &&
                          b.Status != BookingStatus.Cancelled &&
                          ((b.CheckIn <= checkIn && b.CheckOut > checkIn) ||
                           (b.CheckIn < checkOut && b.CheckOut >= checkOut) ||
                           (b.CheckIn >= checkIn && b.CheckOut <= checkOut)));

        return !hasBookings;
    }

    public async Task<bool> UpdateRoomStatusAsync(Guid roomId, RoomStatus status)
    {
        var room = await _context.Rooms.FindAsync(roomId);
        if (room == null)
            return false;

        room.Status = status;
        room.UpdatedAt = DateTime.UtcNow;
        
        if (status == RoomStatus.Available)
            room.LastCleaned = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        
        // Send notification about room status change
        await _notificationService.SendRoomStatusUpdateAsync(roomId, status.ToString());
        
        return true;
    }
}
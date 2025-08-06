using Staylio.Core.Entities;
using Staylio.Core.Enums;

namespace Staylio.Core.Interfaces;

public interface IRoomService
{
    Task<IEnumerable<Room>> GetAllRoomsAsync();
    Task<IEnumerable<Room>> GetAvailableRoomsAsync(DateTime checkIn, DateTime checkOut);
    Task<Room?> GetRoomByIdAsync(Guid id);
    Task<Room?> GetRoomByNumberAsync(string roomNumber);
    Task<Room> CreateRoomAsync(Room room);
    Task<Room> UpdateRoomAsync(Room room);
    Task<bool> DeleteRoomAsync(Guid id);
    Task<bool> IsRoomAvailableAsync(Guid roomId, DateTime checkIn, DateTime checkOut);
    Task<bool> UpdateRoomStatusAsync(Guid roomId, RoomStatus status);
}
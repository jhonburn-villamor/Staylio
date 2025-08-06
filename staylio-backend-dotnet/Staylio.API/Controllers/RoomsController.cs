using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Staylio.API.DTOs.Room;
using Staylio.Core.Entities;
using Staylio.Core.Enums;
using Staylio.Core.Interfaces;

namespace Staylio.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RoomsController : ControllerBase
{
    private readonly IRoomService _roomService;
    private readonly IMapper _mapper;
    private readonly ILogger<RoomsController> _logger;

    public RoomsController(IRoomService roomService, IMapper mapper, ILogger<RoomsController> logger)
    {
        _roomService = roomService;
        _mapper = mapper;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<RoomDto>>> GetAllRooms()
    {
        try
        {
            var rooms = await _roomService.GetAllRoomsAsync();
            var roomDtos = _mapper.Map<IEnumerable<RoomDto>>(rooms);
            return Ok(roomDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while fetching rooms");
            return StatusCode(500, new { message = "An error occurred while fetching rooms" });
        }
    }

    [HttpGet("available")]
    public async Task<ActionResult<IEnumerable<RoomDto>>> GetAvailableRooms(
        [FromQuery] DateTime checkIn,
        [FromQuery] DateTime checkOut)
    {
        try
        {
            if (checkIn >= checkOut)
            {
                return BadRequest(new { message = "Check-out date must be after check-in date" });
            }

            // Ensure DateTime is UTC
            var checkInUtc = checkIn.Kind == DateTimeKind.Unspecified 
                ? DateTime.SpecifyKind(checkIn, DateTimeKind.Utc) 
                : checkIn.ToUniversalTime();
            var checkOutUtc = checkOut.Kind == DateTimeKind.Unspecified 
                ? DateTime.SpecifyKind(checkOut, DateTimeKind.Utc) 
                : checkOut.ToUniversalTime();

            var rooms = await _roomService.GetAvailableRoomsAsync(checkInUtc, checkOutUtc);
            var roomDtos = _mapper.Map<IEnumerable<RoomDto>>(rooms);
            return Ok(roomDtos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while fetching available rooms");
            return StatusCode(500, new { message = "An error occurred while fetching available rooms" });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<RoomDto>> GetRoom(Guid id)
    {
        try
        {
            var room = await _roomService.GetRoomByIdAsync(id);
            if (room == null)
            {
                return NotFound(new { message = "Room not found" });
            }

            var roomDto = _mapper.Map<RoomDto>(room);
            return Ok(roomDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while fetching room {RoomId}", id);
            return StatusCode(500, new { message = "An error occurred while fetching the room" });
        }
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<RoomDto>> CreateRoom([FromBody] CreateRoomDto createRoomDto)
    {
        try
        {
            // Check if room number already exists
            var existingRoom = await _roomService.GetRoomByNumberAsync(createRoomDto.RoomNumber);
            if (existingRoom != null)
            {
                return BadRequest(new { message = "Room number already exists" });
            }

            var room = _mapper.Map<Room>(createRoomDto);
            var createdRoom = await _roomService.CreateRoomAsync(room);
            var roomDto = _mapper.Map<RoomDto>(createdRoom);

            _logger.LogInformation("New room created: {RoomNumber}", createdRoom.RoomNumber);
            return CreatedAtAction(nameof(GetRoom), new { id = roomDto.Id }, roomDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while creating room");
            return StatusCode(500, new { message = "An error occurred while creating the room" });
        }
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<RoomDto>> UpdateRoom(Guid id, [FromBody] UpdateRoomDto updateRoomDto)
    {
        try
        {
            var existingRoom = await _roomService.GetRoomByIdAsync(id);
            if (existingRoom == null)
            {
                return NotFound(new { message = "Room not found" });
            }

            _mapper.Map(updateRoomDto, existingRoom);
            var updatedRoom = await _roomService.UpdateRoomAsync(existingRoom);
            var roomDto = _mapper.Map<RoomDto>(updatedRoom);

            _logger.LogInformation("Room updated: {RoomId}", id);
            return Ok(roomDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while updating room {RoomId}", id);
            return StatusCode(500, new { message = "An error occurred while updating the room" });
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> DeleteRoom(Guid id)
    {
        try
        {
            var success = await _roomService.DeleteRoomAsync(id);
            if (!success)
            {
                return NotFound(new { message = "Room not found" });
            }

            _logger.LogInformation("Room deleted: {RoomId}", id);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while deleting room {RoomId}", id);
            return StatusCode(500, new { message = "An error occurred while deleting the room" });
        }
    }

    [HttpPatch("{id}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> UpdateRoomStatus(Guid id, [FromBody] RoomStatus status)
    {
        try
        {
            var success = await _roomService.UpdateRoomStatusAsync(id, status);
            if (!success)
            {
                return NotFound(new { message = "Room not found" });
            }

            _logger.LogInformation("Room status updated: {RoomId} to {Status}", id, status);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred while updating room status {RoomId}", id);
            return StatusCode(500, new { message = "An error occurred while updating room status" });
        }
    }
}
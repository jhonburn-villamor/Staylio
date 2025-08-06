using AutoMapper;
using Staylio.API.DTOs.Auth;
using Staylio.API.DTOs.Booking;
using Staylio.API.DTOs.Room;
using Staylio.Core.Entities;
using Staylio.Core.Enums;

namespace Staylio.API.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // Room mappings
        CreateMap<Room, RoomDto>()
            .ForMember(dest => dest.Type, opt => opt.MapFrom(src => src.Type.ToString()))
            .ForMember(dest => dest.BedType, opt => opt.MapFrom(src => src.BedType.ToString()))
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()))
            .ForMember(dest => dest.Amenities, opt => opt.MapFrom(src => src.Amenities.Select(a => a.ToString())));
        
        CreateMap<RoomCapacity, RoomCapacityDto>().ReverseMap();
        CreateMap<RoomImage, RoomImageDto>().ReverseMap();
        
        CreateMap<CreateRoomDto, Room>();
        CreateMap<UpdateRoomDto, Room>()
            .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

        // Booking mappings
        CreateMap<Booking, BookingDto>()
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()))
            .ForMember(dest => dest.PaymentStatus, opt => opt.MapFrom(src => src.PaymentStatus.ToString()))
            .ForMember(dest => dest.PaymentMethod, opt => opt.MapFrom(src => src.PaymentMethod.ToString()));
        
        CreateMap<GuestCount, GuestCountDto>().ReverseMap();
        
        CreateMap<ApplicationUser, UserBasicDto>();
        CreateMap<Room, RoomBasicDto>()
            .ForMember(dest => dest.Type, opt => opt.MapFrom(src => src.Type.ToString()));
        
        CreateMap<CreateBookingDto, Booking>()
            .ForMember(dest => dest.Status, opt => opt.MapFrom(src => BookingStatus.Pending))
            .ForMember(dest => dest.PaymentStatus, opt => opt.MapFrom(src => PaymentStatus.Pending));

        // User mappings
        CreateMap<RegisterDto, ApplicationUser>()
            .ForMember(dest => dest.UserName, opt => opt.MapFrom(src => src.Email));
    }
}
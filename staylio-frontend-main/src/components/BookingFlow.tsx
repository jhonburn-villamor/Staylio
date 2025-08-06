import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, BedIcon, UserIcon, CheckCircleIcon } from "lucide-react";
import { DateSelection } from "./booking/DateSelection";
import { RoomSelection } from "./booking/RoomSelection";
import { GuestInformation } from "./booking/GuestInformation";
import { BookingConfirmation } from "./booking/BookingConfirmation";

type BookingStep = 'dates' | 'rooms' | 'guest' | 'confirmation';

interface BookingData {
  checkIn: Date | undefined;
  checkOut: Date | undefined;
  guests: number;
  adults: number;
  children: number;
  rooms: number;
  selectedRoom: any; // Keep for backward compatibility
  selectedRooms: Array<{
    room: any;
    quantity: number;
  }>;
  guestInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    specialRequests: string;
  };
}

export function BookingFlow() {
  const location = useLocation();
  const locationState = location.state as any;
  
  // Check if we have data from the landing page
  const initialStep = locationState?.skipToRooms ? 'rooms' : 'dates';
  const initialData: BookingData = {
    checkIn: locationState?.checkIn || undefined,
    checkOut: locationState?.checkOut || undefined,
    guests: locationState?.guests || 2,
    adults: locationState?.adults || 2,
    children: locationState?.children || 0,
    rooms: 1,
    selectedRoom: null,
    selectedRooms: [],
    guestInfo: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      specialRequests: ''
    }
  };

  const [currentStep, setCurrentStep] = useState<BookingStep>(initialStep);
  const [bookingData, setBookingData] = useState<BookingData>(initialData);

  // Clear location state after using it
  useEffect(() => {
    if (locationState) {
      window.history.replaceState({}, document.title);
    }
  }, []);

  const steps = [
    { id: 'dates', title: 'Check-in & Check-out Date', icon: CalendarIcon },
    { id: 'rooms', title: 'Select Rooms & Rates', icon: BedIcon },
    { id: 'guest', title: 'Guest Information', icon: UserIcon },
    { id: 'confirmation', title: 'Booking Confirmation', icon: CheckCircleIcon }
  ];

  const getCurrentStepIndex = () => steps.findIndex(step => step.id === currentStep);

  const handleNext = () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1].id as BookingStep);
    }
  };

  const handleBack = () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id as BookingStep);
    }
  };

  const updateBookingData = (updates: Partial<BookingData>) => {
    setBookingData(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className="min-h-screen bg-warm-gray py-8">
      <div className="container mx-auto px-4">
        {/* Step Navigation */}
        <Card className="mb-8 shadow-elegant">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => {
                const isActive = step.id === currentStep;
                const isCompleted = getCurrentStepIndex() > index;
                const StepIcon = step.icon;
                
                return (
                  <div key={step.id} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isActive 
                          ? 'bg-primary text-primary-foreground' 
                          : isCompleted 
                            ? 'bg-luxury-gold text-accent-foreground'
                            : 'bg-muted text-muted-foreground'
                      }`}>
                        <StepIcon className="h-6 w-6" />
                      </div>
                      <div className="mt-2 text-center">
                        <div className={`text-sm font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                          {step.title}
                        </div>
                      </div>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`hidden md:block w-24 h-0.5 mx-4 ${
                        isCompleted ? 'bg-luxury-gold' : 'bg-muted'
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Step Content */}
        <Card className="shadow-elegant">
          <CardContent className="p-8">
            {currentStep === 'dates' && (
              <DateSelection 
                bookingData={bookingData}
                updateBookingData={updateBookingData}
                onNext={handleNext}
              />
            )}
            {currentStep === 'rooms' && (
              <RoomSelection 
                bookingData={bookingData}
                updateBookingData={updateBookingData}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === 'guest' && (
              <GuestInformation 
                bookingData={bookingData}
                updateBookingData={updateBookingData}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === 'confirmation' && (
              <BookingConfirmation 
                bookingData={bookingData}
                onBack={handleBack}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
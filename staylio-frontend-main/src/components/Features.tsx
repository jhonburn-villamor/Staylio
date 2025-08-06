import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  WifiIcon, 
  CarIcon, 
  CoffeeIcon, 
  ShieldCheckIcon, 
  ClockIcon, 
  PhoneIcon,
  UtensilsIcon,
  DumbbellIcon 
} from "lucide-react";

const features = [
  {
    icon: WifiIcon,
    title: "Free High-Speed WiFi",
    description: "Stay connected with complimentary high-speed internet throughout the property"
  },
  {
    icon: CarIcon,
    title: "Valet Parking",
    description: "Convenient valet parking service available 24/7 for your peace of mind"
  },
  {
    icon: UtensilsIcon,
    title: "Fine Dining",
    description: "Award-winning restaurants serving international cuisine and local specialties"
  },
  {
    icon: DumbbellIcon,
    title: "Fitness Center",
    description: "State-of-the-art fitness facilities with modern equipment and personal trainers"
  },
  {
    icon: ClockIcon,
    title: "24/7 Concierge",
    description: "Round-the-clock concierge service to assist with all your needs and requests"
  },
  {
    icon: ShieldCheckIcon,
    title: "Enhanced Security",
    description: "Advanced security systems and protocols ensuring your safety and privacy"
  }
];

export function Features() {
  return (
    <section id="features" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Premium Amenities
          </h2>
          <p className="text-xl text-text-subtle max-w-2xl mx-auto">
            Enjoy world-class facilities and services designed to make your stay unforgettable
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="text-center shadow-card hover:shadow-elegant transition-all duration-300 hover:-translate-y-1 group">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-gradient-accent rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="h-8 w-8 text-accent-foreground" />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-text-subtle">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
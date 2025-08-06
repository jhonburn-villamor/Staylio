import { Navigation } from "@/components/Navigation";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircleIcon, GlobeIcon, SparklesIcon, ZapIcon } from "lucide-react";

const About = () => {
  const features = [
    {
      icon: SparklesIcon,
      title: "Curated Luxury",
      description: "Only the best properties make it to our platform."
    },
    {
      icon: ZapIcon,
      title: "Effortless Booking",
      description: "Designed for speed, clarity, and ease."
    },
    {
      icon: GlobeIcon,
      title: "Digitally Native",
      description: "A seamless experience across web and mobile."
    },
    {
      icon: CheckCircleIcon,
      title: "Global Reach, Personal Touch",
      description: "We blend scale with personalization."
    }
  ];

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-warm-gray pt-20">
        {/* Hero Section */}
        <section className="py-16 bg-gradient-hero">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-5xl font-bold mb-6 text-foreground">About Staylio</h1>
              <p className="text-xl leading-relaxed text-text-subtle">
                Staylio is where modern convenience meets timeless luxury. Designed for discerning travelers 
                and curated experiences, Staylio offers a seamless way to discover and reserve the finest 
                accommodations—from boutique escapes to five-star stays—all in just a few taps.
              </p>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <Card className="shadow-elegant mb-12">
                <CardContent className="p-8 md:p-12">
                  <h2 className="text-3xl font-bold mb-6 text-center">Our Philosophy</h2>
                  <p className="text-lg leading-relaxed mb-6">
                    We believe that where you stay defines how you experience the world. That's why we 
                    combine advanced technology with exceptional hospitality, bringing you a digital 
                    platform that's intuitive, elegant, and personalized.
                  </p>
                  <p className="text-lg leading-relaxed mb-6">
                    Whether you're booking a weekend getaway, a luxury business trip, or a dream holiday, 
                    Staylio connects you to handpicked properties that prioritize comfort, style, and service.
                  </p>
                  <p className="text-lg leading-relaxed font-semibold text-primary text-center">
                    Every stay on Staylio is more than just a reservation—it's a tailored experience.
                  </p>
                </CardContent>
              </Card>

              {/* What Makes Us Different */}
              <div className="mb-12">
                <h2 className="text-3xl font-bold mb-8 text-center">What Makes Staylio Different?</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {features.map((feature, index) => {
                    const Icon = feature.icon;
                    return (
                      <Card key={index} className="shadow-elegant hover:shadow-lg transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                              <Icon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                              <p className="text-text-subtle">{feature.description}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>

              {/* Stats Section */}
              <Card className="shadow-elegant bg-gradient-hero text-primary-foreground">
                <CardContent className="p-8 md:p-12">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                    <div>
                      <div className="text-4xl font-bold mb-2">500+</div>
                      <p className="text-sm opacity-90">Premium Properties</p>
                    </div>
                    <div>
                      <div className="text-4xl font-bold mb-2">50+</div>
                      <p className="text-sm opacity-90">Countries</p>
                    </div>
                    <div>
                      <div className="text-4xl font-bold mb-2">100K+</div>
                      <p className="text-sm opacity-90">Happy Guests</p>
                    </div>
                    <div>
                      <div className="text-4xl font-bold mb-2">4.9</div>
                      <p className="text-sm opacity-90">Average Rating</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default About;
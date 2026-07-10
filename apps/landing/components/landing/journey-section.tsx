import { Activity, Box, Cpu, Home as HomeIcon, Lightbulb, Link2, Sliders } from 'lucide-react';
import JourneyStep from './journey-step';

const journeySteps = [
  {
    icon: Lightbulb,
    title: 'Conceptualize Device',
    description:
      'Identify a problem or a need in your daily life and outline the features of your ideal smart device. Consider factors such as usability, automation potential, connectivity, energy efficiency, and integration with existing systems.',
  },
  {
    icon: Cpu,
    title: 'Develop or Integrate Device',
    description:
      'Choose an open-source device or build your own hardware. Then, connect it to an MQTT broker to enable communication between devices and services.',
  },
  {
    icon: Box,
    title: 'Create Device Casing',
    description:
      'Find the ideal place for your device and elevate it with a casing that reflects your style. Explore ready-made designs online, 3D print your own custom creation, or craft a one-of-a-kind wooden enclosure for a truly unique touch.',
  },
  {
    icon: HomeIcon,
    title: 'Set Up Your Home',
    description:
      'Create a virtual representation of your home in the platform. Name your home, add rooms and invite family members or cohabitants with appropriate access rights to ensure collaborative control and monitoring.',
  },
  {
    icon: Link2,
    title: 'Connect MQTT Broker',
    description:
      'Configure the MQTT broker as an external data source for your devices. Set up topics and authentication. Verify message publishing and subscribing to ensure real-time communication between devices and the platform.',
  },
  {
    icon: Sliders,
    title: 'Create Virtual Device',
    description:
      'Define the functions and behaviors of your virtual device, such as sensors, switches, or actuators. Design the user interface for intuitive control and monitoring.',
  },
  {
    icon: Activity,
    title: 'Daily Use',
    description:
      'Interact with your devices daily to take advantage of automation and data tracking. Refine device settings and routines based on usage patterns to enhance your smart home experience.',
  },
];

function JourneySection() {
  return (
    <section>
      <div className="max-w-3xl mx-auto text-center mb-16">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-secondary/10 border border-secondary/20 text-foreground mb-4 select-none">
          <span>Step-by-step device lifecycle guide</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">The Smart Home Journey</h2>
        <p className="mt-3 text-muted-foreground text-sm sm:text-base">
          From a simple idea in your head to a fully automated home. Here is how it all comes together with Senswave.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-4">
        <div className="flex flex-col">
          {journeySteps.map((step, index) => (
            <JourneyStep
              key={step.title}
              stepNumber={index + 1}
              icon={step.icon}
              title={step.title}
              description={step.description}
              isLast={index === journeySteps.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default JourneySection;

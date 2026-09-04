import JourneyStep from './journey-step';

const journeySteps = [
  {
    title: 'Build or integrate the hardware',
    description: 'Prepare the ESP-based device and firmware that will publish state and receive commands.',
  },
  {
    title: 'Connect an MQTT data source',
    description: 'Add the broker and topics that carry data between your hardware and Senswave.',
  },
  {
    title: 'Define the virtual device',
    description: 'Describe its readings and operations so the interface speaks the same language as your firmware.',
  },
  {
    title: 'Compose the dashboard',
    description: 'Arrange the controls and widgets you need for quick daily monitoring and operation.',
  },
  {
    title: 'Use it as part of the home',
    description: 'Place the device in a room, follow live state, and share appropriate access with household members.',
  },
];

function JourneySection() {
  return (
    <section className="py-20 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            From workbench to working home.
          </h2>
          <p className="mt-5 max-w-md leading-7 text-muted-foreground">
            Senswave connects the pieces between a device that works on your desk and one that is useful every day.
          </p>
        </div>
        <ol className="border-t lg:col-span-8">
          {journeySteps.map((step, index) => (
            <JourneyStep
              key={step.title}
              stepNumber={index + 1}
              title={step.title}
              description={step.description}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}

export default JourneySection;

const features = [
  {
    tag: 'HARDWARE',
    title: 'Bring your own device',
    description: 'Start with the ESP8266 or ESP32 hardware and firmware that fit your project.',
  },
  {
    tag: 'TRANSPORT',
    title: 'Connect through MQTT',
    description: 'Link your broker as a data source so device state and commands can move through a familiar protocol.',
  },
  {
    tag: 'INTERFACE',
    title: 'Shape controls around your firmware',
    description:
      'Build dashboards from switches, sliders, color controls, and readings that match what the device does.',
  },
  {
    tag: 'HOUSEHOLD',
    title: 'Share the home, not credentials',
    description: 'Invite household members and give them access to the devices and dashboards they need.',
  },
];

function FeaturesSection() {
  return (
    <section className="py-16 sm:py-20 lg:py-24">
      <div className="max-w-3xl">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Your firmware sets the rules. Senswave gives it a home.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          Keep the hardware workflow you already know, then add a consistent interface for control, monitoring, and
          household access.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="flex flex-col justify-between rounded-xl border border-border bg-surface-raised p-5 sm:p-6"
          >
            <div>
              <span className="font-mono text-xs font-semibold tracking-wider text-secondary-foreground uppercase">
                {feature.tag}
              </span>
              <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default FeaturesSection;

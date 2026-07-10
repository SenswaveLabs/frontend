interface FAQItemProps {
  question: string;
  answer: React.ReactNode;
  emoji: string;
}

function FAQItem({ question, answer, emoji }: FAQItemProps) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="flex items-start sm:items-center gap-3 font-semibold text-foreground">
        <span
          className="text-xl shrink-0"
          role="img"
          aria-label="icon"
        >
          {emoji}
        </span>
        <span className="text-sm sm:text-base">{question}</span>
      </h3>
      <div className="pl-10 text-xs sm:text-sm text-muted-foreground leading-relaxed">{answer}</div>
    </div>
  );
}

export default FAQItem;

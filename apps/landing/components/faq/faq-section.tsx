import fs from 'node:fs';
import path from 'node:path';
import { parseInline } from '../markdown';
import FAQItem from './faq-item';

interface FAQItemData {
  emoji: string;
  question: string;
  answer: string;
}

interface FAQSectionData {
  title: string;
  items: FAQItemData[];
}

const emojiRegex = /^([^\w\s]+)\s+(.*)$/;

function parseFAQMarkdown(): FAQSectionData[] {
  const filePath = path.join(process.cwd(), 'content/faq.md');
  const fileContent = fs.readFileSync(filePath, 'utf8');

  const lines = fileContent.replace(/\r\n/g, '\n').split('\n');
  const sections: FAQSectionData[] = [];
  let currentSection: FAQSectionData | null = null;
  let currentItem: FAQItemData | null = null;
  let currentAnswerLines: string[] = [];

  const flushItem = () => {
    if (currentItem && currentSection) {
      currentItem.answer = currentAnswerLines.join(' ').trim();
      currentSection.items.push(currentItem);
      currentItem = null;
      currentAnswerLines = [];
    }
  };

  const flushSection = () => {
    flushItem();
    if (currentSection) {
      sections.push(currentSection);
      currentSection = null;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('# ')) {
      flushSection();
      const title = trimmed.substring(2).trim();
      currentSection = { title, items: [] };
    } else if (trimmed.startsWith('## ')) {
      flushItem();
      const questionText = trimmed.substring(3).trim();

      const match = questionText.match(emojiRegex);
      let emoji = '❓';
      let question = questionText;
      if (match) {
        emoji = match[1] || '❓';
        question = match[2] || '';
      }

      currentItem = { emoji, question, answer: '' };
    } else {
      if (currentItem && trimmed !== '') {
        currentAnswerLines.push(trimmed);
      }
    }
  }

  flushSection();
  return sections;
}

function FAQSection() {
  const sections = parseFAQMarkdown();

  return (
    <div className="flex flex-col gap-12 max-w-4xl mx-auto">
      {sections.map((section, secIdx) => (
        <section
          key={`sec-${secIdx}`}
          className="flex flex-col gap-8"
        >
          <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
          <div className="flex flex-col gap-8">
            {section.items.map((faq, faqIdx) => (
              <FAQItem
                key={`faq-${secIdx}-${faqIdx}`}
                question={faq.question}
                answer={parseInline(faq.answer)}
                emoji={faq.emoji}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default FAQSection;

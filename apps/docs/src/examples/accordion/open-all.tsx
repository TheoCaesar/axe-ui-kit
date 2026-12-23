import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button } from "@nexa-ui/react";
import { useState } from "react";

const questions = [
  { id: "cards", question: "Which cards do you accept?", answer: "All the common ones." },
  { id: "invoice", question: "Can I pay by invoice?", answer: "Yes, from ten people." },
];

export default function OpenAll() {
  const [open, setOpen] = useState<readonly string[]>([]);
  return (
    <div className="demo-stack">
      <Button
        size="sm"
        variant="secondary"
        style={{ justifySelf: "start" }}
        onClick={() => setOpen(open.length ? [] : questions.map((q) => q.id))}
      >
        {open.length ? "Close all" : "Open all"}
      </Button>
      <Accordion multiple value={open} onValueChange={setOpen}>
        {questions.map((q) => (
          <AccordionItem key={q.id} value={q.id}>
            <AccordionTrigger>{q.question}</AccordionTrigger>
            <AccordionContent>{q.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

import { memo } from "react";
import {
  StepCardDescription,
  StepCardItem,
  StepCardLink,
  StepCardLinks,
  StepCardList,
  StepCardNumber,
  StepCardTitle,
} from "./step-cards-style";

export interface StepCard {
  title: string;
  description: string;
  // 해당 화면으로 가는 링크
  links?: { label: string; href: string }[];
}

interface StepCardsProps {
  steps: StepCard[];
}

function StepCardsComponent({ steps }: StepCardsProps) {
  return (
    <StepCardList>
      {steps.map((step, index) => (
        <StepCardItem key={step.title}>
          <StepCardNumber aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </StepCardNumber>
          <StepCardTitle>{step.title}</StepCardTitle>
          <StepCardDescription>{step.description}</StepCardDescription>
          {step.links && (
            <StepCardLinks>
              {step.links.map((link) => (
                <StepCardLink key={link.href} href={link.href}>
                  {link.label}
                </StepCardLink>
              ))}
            </StepCardLinks>
          )}
        </StepCardItem>
      ))}
    </StepCardList>
  );
}

export const StepCards = memo(StepCardsComponent);

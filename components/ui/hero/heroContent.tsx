"use client";

import { WhatsAppIcon } from "@/ui/assets/svg";
import Button from "@/ui/button";
import Heading from "@/ui/head";
import Text from "@/ui/text";
import { useLanguage } from "@/hooks/languageContext";
import { copy, siteContact } from "@/lib/copy";
import { cn } from "@/lib/utils";

export default function HeroContent() {
  const { language } = useLanguage();
  const text = copy[language];

  return (
    <div className="flex h-full flex-col items-start justify-center gap-4 p-8 text-left sm:max-w-[600px] md:max-w-[600px] md:py-16 lg:order-2 lg:max-w-none lg:px-10 lg:py-8">
      <div className="space-y-2 text-left">
        <Heading
          as="h1"
          intent="hero-section"
          className={cn(
            language === "si" &&
              "font-sinhala text-[26px] leading-tight md:text-[32px] xl:text-[40px]",
          )}
        >
          {text.heroTitleLead}{" "}
          <span className="text-[#377DFF]">{text.heroTitleAccent}</span>
        </Heading>
        <Text
          size="sm"
          className={cn(language === "si" && "font-sinhala")}
        >
          {text.heroBody}
        </Text>
      </div>
      <Button
        href={`https://wa.me/${siteContact.phoneIntl}`}
        target="_blank"
        rel="noopener noreferrer"
        fontSize="sm"
        className={cn(
          "inline-flex items-center gap-2 px-10 py-3 md:text-lg",
          language === "si" && "font-sinhala",
        )}
      >
        <WhatsAppIcon fill="#FEFEFE" className="h-5 w-5 shrink-0" />
        {text.heroButton}
      </Button>
    </div>
  );
}

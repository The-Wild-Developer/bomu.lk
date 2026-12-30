"use client";

import SectionLayout from "@/layouts/sectionLayout";
import {
  ClockIcon,
  DeliveryIcon,
  DiscountIcon,
  MoneyIcon,
} from "@/ui/assets/svg";
import Heading from "@/ui/head";
import Text from "@/ui/text";
import { useLanguage } from "@/hooks/languageContext";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";

const groupStyles = {
  booking: {
    Icon: MoneyIcon,
    card: "bg-gradient-to-br from-[#FFF4CC] to-[#FFE3C2]",
  },
  waiting: {
    Icon: ClockIcon,
    card: "bg-gradient-to-br from-[#E6F1FF] to-[#EEE9FF]",
  },
  discounts: {
    Icon: DiscountIcon,
    card: "bg-gradient-to-br from-[#FFE6F0] to-[#FFDDE9]",
  },
  pickup: {
    Icon: DeliveryIcon,
    card: "bg-gradient-to-br from-[#FFEDE3] to-[#FFE4EA]",
  },
} as const;

export default function ChargesSection() {
  const { language } = useLanguage();
  const charges = copy[language].charges;
  const sinhala = language === "si";

  return (
    <SectionLayout id="charges" bg="bg-[#FFFDF8]">
      <div className="space-y-8 px-4 py-10 md:px-8 md:py-16">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <div className="mx-auto flex w-fit items-center gap-3">
            <span
              aria-hidden
              className="h-1.5 w-8 rounded-full bg-gradient-to-r from-[#FFB800] to-[#FF5F8F] sm:w-12"
            />
            <Heading
              as="h2"
              intent="base-section"
              className={cn(
                "font-semibold leading-[1.15]",
                sinhala ? "font-sinhala" : "tracking-tight",
              )}
            >
              {charges.title}
            </Heading>
            <span
              aria-hidden
              className="h-1.5 w-8 rounded-full bg-gradient-to-r from-[#FFB800] to-[#FF5F8F] sm:w-12"
            />
          </div>
          <Text
            size="lg"
            weight={500}
            family="poppins"
            color="black/800"
            className={cn(sinhala && "font-sinhala")}
          >
            {charges.lead}
          </Text>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {charges.groups.map((group) => {
            const { Icon, card } = groupStyles[group.id];

            return (
              <article
                key={group.id}
                className={cn(
                  "flex h-full flex-col gap-5 rounded-[20px] p-6",
                  card,
                )}
              >
                <Icon className="h-10 w-10" />
                <div className="space-y-4">
                  <Text
                    size="lg"
                    weight={600}
                    family="poppins"
                    color="black/800"
                    className={cn(sinhala && "font-sinhala")}
                  >
                    {group.title}
                  </Text>
                  <ul className="space-y-4">
                    {group.items.map((item) => (
                      <li key={item.label} className="space-y-1">
                        <Text
                          size="sm"
                          color="gray"
                          className={cn(
                            "leading-6",
                            sinhala && "font-sinhala",
                          )}
                        >
                          {item.label}
                        </Text>
                        <Text
                          size="lg"
                          weight={600}
                          family="poppins"
                          color="black/800"
                          className={cn(sinhala && "font-sinhala")}
                        >
                          {item.value}
                        </Text>
                      </li>
                    ))}
                  </ul>
                  {group.note ? (
                    <Text
                      size="sm"
                      color="gray"
                      className={cn("leading-6", sinhala && "font-sinhala")}
                    >
                      {group.note}
                    </Text>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </SectionLayout>
  );
}

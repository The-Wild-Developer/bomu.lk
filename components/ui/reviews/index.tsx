"use client";

import { FormEvent, useEffect, useState } from "react";

import SectionLayout from "@/layouts/sectionLayout";
import Button from "@/ui/button";
import Heading from "@/ui/head";
import Text from "@/ui/text";
import { useLanguage } from "@/hooks/languageContext";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";

type Reaction = "like" | "dislike" | "love" | "sad" | "angry";

type ReviewSummary = {
  count: number;
  average: number;
  likes: number;
  dislikes: number;
  loves: number;
  sads: number;
  angries: number;
};

type IconProps = { className?: string; id: string };

const emptySummary: ReviewSummary = {
  count: 0,
  average: 0,
  likes: 0,
  dislikes: 0,
  loves: 0,
  sads: 0,
  angries: 0,
};

const reviewIdKey = "bomu-review-id";
const reviewStarsKey = "bomu-review-stars";
const reactionKey = "bomu-review-reaction";
const voterIdKey = "bomu-review-voter";

function StarIcon({ className, id }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE259" />
          <stop offset="100%" stopColor="#FFA751" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M17.56 21a1 1 0 0 1-.46-.11L12 18.22l-5.1 2.67a1 1 0 0 1-1.45-1.06l1-5.63-4.12-4a1 1 0 0 1-.25-1 1 1 0 0 1 .81-.68l5.7-.83 2.51-5.13a1 1 0 0 1 1.8 0l2.54 5.12 5.7.83a1 1 0 0 1 .81.68 1 1 0 0 1-.25 1l-4.12 4 1 5.63a1 1 0 0 1-.4 1 1 1 0 0 1-.62.18z"
      />
    </svg>
  );
}

function ThumbIcon({
  className,
  id,
  down,
}: IconProps & { down?: boolean }) {
  const from = down ? "#FF9A44" : "#4FACFE";
  const to = down ? "#FC6076" : "#6A5AF9";

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <g
        fill={`url(#${id})`}
        transform={down ? "rotate(180 12 12)" : undefined}
      >
        <rect x="2" y="10" width="4" height="11" rx="1.2" />
        <path d="M8 21h8.6a2.4 2.4 0 0 0 2.36-1.97l1.4-7.6A2.4 2.4 0 0 0 18 8.6h-4.2l.6-3.1A2.3 2.3 0 0 0 12.15 2.8L8 10z" />
      </g>
    </svg>
  );
}

function HeartIcon({ className, id }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF7EB3" />
          <stop offset="100%" stopColor="#E3005A" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M12 21.2s-7.6-4.6-9.7-9.3C.8 8.5 2.9 4.4 6.8 4.4c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.9 0 6 4.1 4.5 7.5-2.1 4.7-9.7 9.3-9.7 9.3z"
      />
      <ellipse cx="7.6" cy="8.6" rx="1.6" ry="1" fill="#FFFFFF" opacity="0.55" />
    </svg>
  );
}

function SadIcon({ className, id }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE38A" />
          <stop offset="100%" stopColor="#FFB300" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill={`url(#${id})`} />
      <circle cx="8.5" cy="10" r="1.3" fill="#5B3A00" />
      <circle cx="15.5" cy="10" r="1.3" fill="#5B3A00" />
      <path
        d="M8.2 17c1.1-1.4 2.4-2.1 3.8-2.1s2.7.7 3.8 2.1"
        fill="none"
        stroke="#5B3A00"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M17.4 12.3c.9 1.3 1.4 2.2 1.4 2.9a1.4 1.4 0 0 1-2.8 0c0-.7.5-1.6 1.4-2.9z"
        fill="#38B6FF"
      />
    </svg>
  );
}

function AngryIcon({ className, id }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF9966" />
          <stop offset="100%" stopColor="#E52D27" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill={`url(#${id})`} />
      <path
        d="M6.8 8.2l3.2 1.6M17.2 8.2L14 9.8"
        stroke="#5A0A00"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="8.8" cy="11.6" r="1.2" fill="#5A0A00" />
      <circle cx="15.2" cy="11.6" r="1.2" fill="#5A0A00" />
      <path
        d="M8.6 17.2c1-1 2.1-1.5 3.4-1.5s2.4.5 3.4 1.5"
        fill="none"
        stroke="#5A0A00"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const reactionStyles: Record<
  Reaction,
  {
    countKey: keyof ReviewSummary;
    Icon: (props: IconProps) => JSX.Element;
    button: string;
    card: string;
    iconAnimation: string;
  }
> = {
  like: {
    countKey: "likes",
    Icon: (props) => <ThumbIcon {...props} />,
    button: "bg-[#E6F1FF] text-[#2F5BEA] hover:bg-[#D3E6FF]",
    card: "bg-gradient-to-br from-[#E6F1FF] to-[#EEE9FF]",
    iconAnimation: "animate-review-like",
  },
  dislike: {
    countKey: "dislikes",
    Icon: (props) => <ThumbIcon {...props} down />,
    button: "bg-[#FFEDE3] text-[#E0562B] hover:bg-[#FFE0CF]",
    card: "bg-gradient-to-br from-[#FFEDE3] to-[#FFE4EA]",
    iconAnimation: "animate-review-dislike",
  },
  love: {
    countKey: "loves",
    Icon: HeartIcon,
    button: "bg-[#FFE6F0] text-[#D6246E] hover:bg-[#FFD4E6]",
    card: "bg-gradient-to-br from-[#FFE6F0] to-[#FFDDE9]",
    iconAnimation: "animate-review-love",
  },
  sad: {
    countKey: "sads",
    Icon: SadIcon,
    button: "bg-[#FFF6D6] text-[#B07800] hover:bg-[#FFEFB8]",
    card: "bg-gradient-to-br from-[#FFF6D6] to-[#E4F4FF]",
    iconAnimation: "animate-review-sad",
  },
  angry: {
    countKey: "angries",
    Icon: AngryIcon,
    button: "bg-[#FFE5E2] text-[#D12F1F] hover:bg-[#FFD3CE]",
    card: "bg-gradient-to-br from-[#FFE5E2] to-[#FFEBD9]",
    iconAnimation: "animate-review-angry",
  },
};

const reactionOrder: Reaction[] = ["like", "dislike", "love", "sad", "angry"];

export default function ReviewsSection() {
  const { language } = useLanguage();
  const reviews = copy[language].reviews;
  const sinhala = language === "si";
  const [summary, setSummary] = useState<ReviewSummary>(emptySummary);
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [voterId, setVoterId] = useState<string | null>(null);
  const [selectedReaction, setSelectedReaction] = useState<Reaction | null>(
    null,
  );
  const [toast, setToast] = useState<{ id: number; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const reactionLabels: Record<Reaction, { button: string; card: string }> = {
    like: { button: reviews.like, card: reviews.likeCard },
    dislike: { button: reviews.dislike, card: reviews.dislikeCard },
    love: { button: reviews.love, card: reviews.loveCard },
    sad: { button: reviews.sad, card: reviews.sadCard },
    angry: { button: reviews.angry, card: reviews.angryCard },
  };

  const applySummary = (data: Partial<ReviewSummary>) => {
    setSummary({
      count: data.count ?? 0,
      average: data.average ?? 0,
      likes: data.likes ?? 0,
      dislikes: data.dislikes ?? 0,
      loves: data.loves ?? 0,
      sads: data.sads ?? 0,
      angries: data.angries ?? 0,
    });
  };

  useEffect(() => {
    const savedId = window.localStorage.getItem(reviewIdKey);
    if (savedId) setReviewId(savedId);

    const savedVoterId = window.localStorage.getItem(voterIdKey);
    if (savedVoterId) setVoterId(savedVoterId);

    const savedStars = Number(window.localStorage.getItem(reviewStarsKey));
    if (Number.isInteger(savedStars) && savedStars >= 1 && savedStars <= 5) {
      setStars(savedStars);
    }

    const savedReaction = window.localStorage.getItem(reactionKey);
    if (
      savedReaction &&
      reactionOrder.includes(savedReaction as Reaction)
    ) {
      setSelectedReaction(savedReaction as Reaction);
    }

    fetch("/api/reviews", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: ReviewSummary) => applySummary(data))
      .catch(() => applySummary(emptySummary));
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (stars < 1) {
      setError(reviews.needStars);
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ stars, reviewId }),
      });

      if (!response.ok) {
        setError(reviews.needStars);
        return;
      }

      const data = (await response.json()) as ReviewSummary & {
        reviewId?: string;
      };
      applySummary(data);

      if (data.reviewId) {
        window.localStorage.setItem(reviewIdKey, data.reviewId);
        setReviewId(data.reviewId);
      }

      window.localStorage.setItem(reviewStarsKey, String(stars));
      setHover(0);
      setToast({ id: Date.now(), text: reviews.thanks });
    } catch {
      setError(reviews.saveError);
    } finally {
      setSaving(false);
    }
  };

  const sendVote = async (action: Reaction) => {
    setError("");

    if (action === selectedReaction) {
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          action,
          previousAction: selectedReaction,
          voterId,
        }),
      });

      if (!response.ok) {
        setError(reviews.saveError);
        return;
      }

      const data = (await response.json()) as ReviewSummary & {
        voterId?: string;
      };
      applySummary(data);

      if (data.voterId) {
        window.localStorage.setItem(voterIdKey, data.voterId);
        setVoterId(data.voterId);
      }

      window.localStorage.setItem(reactionKey, action);
      setSelectedReaction(action);
      setToast({ id: Date.now(), text: reviews.reacted });
    } catch {
      setError(reviews.saveError);
    } finally {
      setSaving(false);
    }
  };

  const activeStars = hover || stars;

  return (
    <SectionLayout
      id="reviews"
      bg="bg-gradient-to-br from-[#FFF8E7] via-[#FFF0F6] to-[#EAF3FF]"
    >
      <div className="grid items-start gap-10 px-4 py-10 md:px-8 md:py-16 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-6 text-left">
          <div className="flex w-fit items-center gap-3">
            <span
              aria-hidden
              className="w-1.5 self-stretch rounded-full bg-gradient-to-b from-[#FFB800] to-[#FF5F8F]"
            />
            <Heading
              as="h2"
              intent="base-section"
              className={cn(
                "font-semibold leading-[1.15]",
                sinhala ? "font-sinhala" : "tracking-tight",
              )}
            >
              {reviews.title}
            </Heading>
          </div>
          <Text
            size="lg"
            weight={500}
            family="poppins"
            color="black/800"
            className={cn(sinhala && "font-sinhala")}
          >
            {reviews.lead}
          </Text>

          <form
            className="space-y-5 rounded-3xl bg-white/80 px-4 py-6 md:px-8"
            onSubmit={onSubmit}
          >
            <div className="space-y-2">
              <Text
                size="sm"
                weight={500}
                color="black/800"
                className={cn(sinhala && "font-sinhala")}
              >
                {reviews.stars}
              </Text>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} ${reviews.starLabel}`}
                    aria-pressed={stars === value}
                    disabled={saving}
                    className={cn(
                      "rounded-full p-1 transition-transform hover:scale-110 disabled:opacity-60",
                      value > activeStars && "opacity-30 grayscale",
                    )}
                    onMouseEnter={() => setHover(value)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => {
                      setStars(value);
                      setError("");
                    }}
                  >
                    <StarIcon id={`form-star-${value}`} className="h-9 w-9" />
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              fontSize="sm"
              disabled={saving}
              className={cn(
                "rounded-full bg-gradient-to-r from-[#FFB800] via-[#FF7A59] to-[#FF5F8F] py-3 md:text-base",
                sinhala && "font-sinhala",
              )}
            >
              {reviews.submit}
            </Button>
          </form>

          <div className="flex flex-wrap gap-3">
            {reactionOrder.map((reaction) => {
              const { Icon, button } = reactionStyles[reaction];

              return (
                <button
                  key={reaction}
                  type="button"
                  aria-pressed={selectedReaction === reaction}
                  disabled={saving}
                  onClick={() => sendVote(reaction)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60",
                    button,
                    selectedReaction === reaction && "ring-2 ring-current",
                    sinhala ? "font-sinhala" : "font-inter",
                  )}
                >
                  <Icon id={`button-${reaction}`} className="h-6 w-6" />
                  {reactionLabels[reaction].button}
                </button>
              );
            })}
          </div>

          {error && (
            <Text
              size="sm"
              weight={500}
              color="black/800"
              className={cn(sinhala && "font-sinhala")}
            >
              {error}
            </Text>
          )}

        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:pt-16">
          <article className="flex h-[148px] flex-col items-start justify-between rounded-[20px] bg-gradient-to-br from-[#FFF4CC] to-[#FFE3C2] p-5">
            <Text
              size="lg"
              weight={500}
              family="poppins"
              color="black/800"
              className={cn(sinhala && "font-sinhala")}
            >
              {reviews.starCard}
            </Text>
            <div className="flex w-full items-center justify-between">
              <StarIcon
                id="card-star"
                className="h-14 w-14 animate-review-star"
              />
              <Text size="lg" weight={500} family="poppins" color="black/800">
                {summary.average}
              </Text>
            </div>
          </article>

          {reactionOrder.map((reaction) => {
            const { Icon, card, countKey, iconAnimation } =
              reactionStyles[reaction];

            return (
              <article
                key={reaction}
                className={cn(
                  "flex h-[148px] flex-col items-start justify-between rounded-[20px] p-5",
                  card,
                )}
              >
                <Text
                  size="lg"
                  weight={500}
                  family="poppins"
                  color="black/800"
                  className={cn(sinhala && "font-sinhala")}
                >
                  {reactionLabels[reaction].card}
                </Text>
                <div className="flex w-full items-center justify-between">
                  <Icon
                    id={`card-${reaction}`}
                    className={cn("h-14 w-14", iconAnimation)}
                  />
                  <Text
                    size="lg"
                    weight={500}
                    family="poppins"
                    color="black/800"
                  >
                    {summary[countKey]}
                  </Text>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-gradient-to-r from-[#FFB800] via-[#FF7A59] to-[#FF5F8F] px-6 py-3 text-sm font-semibold text-white shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          <span className={cn(sinhala ? "font-sinhala" : "font-inter")}>
            {toast.text}
          </span>
        </div>
      )}
    </SectionLayout>
  );
}

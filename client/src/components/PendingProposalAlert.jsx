import React, { useEffect, useRef, useState } from "react";

// On short screens the pending proposal can sit partly or fully off screen.
// usePendingCardAlert tracks whether the whole card is on screen; while it
// isn't and the player still has to vote, <PendingProposalAlert> pops up a
// bouncing button that scrolls to it. A card taller than the window counts as
// on screen once it fills the window. Shared by MaterialsPanel and DemoUI.
//
//   const alert = usePendingCardAlert(needsMyVote, pendingProposal?.id);
//   <div ref={alert.cardRef}>…pending card…</div>
//   <PendingProposalAlert {...alert} />
export function usePendingCardAlert(needsMyVote, proposalId) {
  const cardRef = useRef(null);
  const [onScreen, setOnScreen] = useState(true);
  const [isAbove, setIsAbove] = useState(false);

  useEffect(() => {
    if (!needsMyVote) return;
    const check = () => {
      const el = cardRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const fits = r.height <= vh;
      setOnScreen(fits ? r.top >= 0 && r.bottom <= vh : r.top <= 0 && r.bottom >= vh);
      setIsAbove(r.bottom < vh / 2 && r.top < 0);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    const ro = new ResizeObserver(check);
    if (cardRef.current) ro.observe(cardRef.current);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      ro.disconnect();
    };
  }, [needsMyVote, proposalId]);

  const scrollToCard = () => {
    const el = cardRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: el.offsetHeight <= window.innerHeight ? "center" : "start" });
  };

  return { cardRef, show: needsMyVote && !onScreen, isAbove, scrollToCard };
}

// Pops up from below the window with an overshoot (animate-pop-up, once),
// then keeps bouncing (animate-bounce). Centered over the materials area (the
// left 85% of the screen, beside the video column).
export function PendingProposalAlert({ show, isAbove, scrollToCard }) {
  if (!show) return null;
  return (
    <div className="fixed bottom-8 left-[42.5%] z-20 animate-pop-up">
      <button
        onClick={scrollToCard}
        className="animate-bounce flex items-center gap-2 px-6 py-3 rounded-full bg-red-600 text-white text-lg font-bold shadow-2xl ring-4 ring-red-200 hover:bg-red-700 whitespace-nowrap"
      >
        New proposal — vote now
        <span aria-hidden="true">{isAbove ? "↑" : "↓"}</span>
      </button>
    </div>
  );
}

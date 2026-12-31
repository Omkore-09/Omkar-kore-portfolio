"use client";

import Image from "next/image";
import { BookOpen, BriefcaseBusiness, GraduationCap, ShieldCheck } from "lucide-react";
import { gsap } from "gsap";
import { useStage } from "@/components/demos/useStage";

const ROLES = [
  { name: "Student", icon: GraduationCap, className: "left-[2%] top-[12%]" },
  { name: "Alumni", icon: BriefcaseBusiness, className: "right-[1%] top-[3%]" },
  { name: "Teacher", icon: BookOpen, className: "left-[7%] bottom-[7%]" },
  { name: "Admin", icon: ShieldCheck, className: "right-[4%] bottom-[14%]" },
];

/** The live site in a glass window, with the four kinds of people who use it. */
export function PortalDemo() {
  const ref = useStage<HTMLDivElement>((find) => {
    const timeline = gsap.timeline();
    timeline
      .from(find("[data-window]"), { rotateY: -32, rotateX: 14, scale: 0.8, opacity: 0, duration: 1.2, ease: "power3.out" })
      .from(find("[data-role]"), { scale: 0, duration: 0.7, stagger: 0.12, ease: "back.out(2)" }, "-=0.6");
    find("[data-role]").forEach((role, index) => {
      timeline.to(
        role,
        { y: index % 2 ? 12 : -12, duration: 2 + index * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1 },
        1.6,
      );
    });
    timeline.to(find("[data-window]"), { rotateY: -9, rotateX: 4, duration: 4, ease: "sine.inOut", yoyo: true, repeat: -1 }, 1.4);
    return timeline;
  });

  return (
    <div ref={ref} className="demo perspective-distant" role="img" aria-label="The AlumniConnect home page, used by students, alumni, teachers and administrators">
      <div data-window className="glass demo-window">
        <span className="demo-dots" />
        <Image
          src="/projects/alumniconnect.jpg"
          alt=""
          width={1388}
          height={830}
          sizes="(min-width: 768px) 46vw, 86vw"
          className="w-full rounded-[0.875rem]"
        />
      </div>
      {ROLES.map(({ name, icon: Icon, className }) => (
        <span key={name} data-role className={`glass demo-chip ${className}`}>
          <Icon aria-hidden="true" className="size-[1.2em]" />
          {name}
        </span>
      ))}
    </div>
  );
}

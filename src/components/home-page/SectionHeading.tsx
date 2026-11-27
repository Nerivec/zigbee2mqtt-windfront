export default function SectionHeading({ children }: { children: string }) {
    return <h2 className="border-s-2 border-primary/70 ps-2.5 text-base font-semibold wrap-anywhere">{children}</h2>;
}

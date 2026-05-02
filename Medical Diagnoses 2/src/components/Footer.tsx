// Abdullah Oussan | Abdullah Corp
import { Heart } from "lucide-react";

export const Footer = () => (
  <footer className="mt-16 border-t border-border/40 py-6">
    <div className="mx-auto flex max-w-2xl items-center justify-center gap-2 px-4 text-sm text-muted-foreground">
      <span>Made by</span>
      <span className="font-display font-semibold text-primary">Abdullah Oussan</span>
      <Heart className="h-3.5 w-3.5 fill-accent text-accent" />
    </div>
  </footer>
);

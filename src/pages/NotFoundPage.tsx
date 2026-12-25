import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-6xl font-black text-primary">404</p>
      <p className="mt-2 text-lg font-bold">Halaman tidak ditemukan</p>
      <Button asChild className="mt-6">
        <Link to="/">Kembali ke beranda</Link>
      </Button>
    </div>
  );
}

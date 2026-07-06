import logo from "../assets/logo-unuha.png";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-primary-50 bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-6 text-sm text-gray-500">
        <img src={logo} alt="Universitas Nurul Huda" className="h-8 w-8 rounded-full" />
        <span>
          © {new Date().getFullYear()} PPKA Universitas Nurul Huda — Sistem Informasi Alumni & Karir
        </span>
      </div>
    </footer>
  );
}

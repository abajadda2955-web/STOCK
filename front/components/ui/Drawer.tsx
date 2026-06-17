"use client";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function Drawer({
  open,
  onClose,
  title,
  children,
}: DrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 z-50">
      <div className="absolute right-0 top-0 h-full w-[450px] bg-white shadow-xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-[#061A40]">
            {title}
          </h2>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-[#105D90] text-xl transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-5 overflow-y-auto h-[calc(100%-70px)]">
          {children}
        </div>
      </div>
    </div>
  );
}
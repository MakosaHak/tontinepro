import { Share, Plus, X } from 'lucide-react'

interface IosInstallGuideProps {
  onClose: () => void
}

export default function IosInstallGuide({ onClose }: IosInstallGuideProps) {
  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-end">
      <div className="bg-white rounded-t-3xl w-full p-6 pb-28">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-xl text-gray-900">Installer TontinePro</h3>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
            <X size={18} className="text-gray-500" />
          </button>
        </div>
        <p className="text-sm text-gray-500 font-semibold mb-5">
          Sur iPhone, ajoutez l&apos;application à votre écran d&apos;accueil :
        </p>
        <ol className="space-y-4">
          <li className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#1a5c3a]/10 flex items-center justify-center flex-shrink-0">
              <Share size={16} color="#1a5c3a" />
            </div>
            <p className="text-sm text-gray-700 font-semibold pt-1">
              Appuyez sur <span className="font-bold text-gray-900">Partager</span> en bas de Safari
            </p>
          </li>
          <li className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#f5a623]/15 flex items-center justify-center flex-shrink-0">
              <Plus size={16} color="#f5a623" />
            </div>
            <p className="text-sm text-gray-700 font-semibold pt-1">
              Choisissez <span className="font-bold text-gray-900">Sur l&apos;écran d&apos;accueil</span>
            </p>
          </li>
          <li className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#1a5c3a]/10 flex items-center justify-center flex-shrink-0 font-display font-bold text-[#1a5c3a] text-sm">
              OK
            </div>
            <p className="text-sm text-gray-700 font-semibold pt-1">
              Confirmez avec <span className="font-bold text-gray-900">Ajouter</span>
            </p>
          </li>
        </ol>
        <button
          type="button"
          onClick={onClose}
          className="w-full h-12 mt-6 bg-[#1a5c3a] rounded-2xl font-display font-bold text-white"
        >
          Compris
        </button>
      </div>
    </div>
  )
}

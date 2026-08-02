import type { Profile } from '@/lib/auth'
import { avatarUrl } from '@/lib/images'
import { cn } from '@/lib/utils'

interface ProfileCardProps {
  profile: Profile
  selected?: boolean
  onSelect: (id: number) => void
}

export function ProfileCard({ profile, selected, onSelect }: ProfileCardProps) {
  return (
    <button
      onClick={() => onSelect(profile.id)}
      aria-label={`Entrar como ${profile.name}`}
      className={cn(
        'group flex flex-col items-center gap-2 rounded-md3-md p-3',
        'transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-accent',
        selected && 'bg-surface-raised',
      )}
    >
      <span className="relative">
        <img
          src={profile.avatar || avatarUrl(profile.name)}
          alt={profile.name}
          className="h-24 w-24 rounded-md3-md object-cover ring-2 ring-transparent transition-all group-hover:ring-accent sm:h-32 sm:w-32"
        />
        {profile.kids && (
          <span className="absolute -right-1 -top-1 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">
            KIDS
          </span>
        )}
      </span>
      <span className="text-sm font-medium text-content-secondary group-hover:text-content-primary">
        {profile.name}
      </span>
    </button>
  )
}

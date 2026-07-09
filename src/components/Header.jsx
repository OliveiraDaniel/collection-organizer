import '../styles/Header.css'

export default function Header({ onLogout, user }) {
  const displayName = user?.user_metadata?.full_name?.split(' ')[0]
    ?? user?.user_metadata?.name?.split(' ')[0]
    ?? user?.email?.split('@')[0]

  return (
    <header className="header">
      <span className="header-title">
        COLLECTION <span className="header-title-accent">ORGANIZER</span>
      </span>
      {onLogout && (
        <div className="header-user">
          {user?.user_metadata?.avatar_url && (
            <img className="header-avatar" src={user.user_metadata.avatar_url} alt={displayName} />
          )}
          <span className="header-email">{displayName}</span>
          <button className="btn-logout" onClick={onLogout}>Sair</button>
        </div>
      )}
    </header>
  )
}

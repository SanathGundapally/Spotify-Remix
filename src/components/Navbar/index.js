import {Link, withRouter} from 'react-router-dom'
import Cookies from 'js-cookie'
import './index.css'

const Navbar = props => {
  const onClickLogout = () => {
    const {history} = props
    Cookies.remove('jwt_token')
    history.replace('/login')
  }

  return (
    <nav className="nav-header">
      <Link to="/">
        <img
          src="https://res.cloudinary.com/prveytgn/image/upload/v1793629897/music.png"
          alt="website logo"
          className="image"
        />
      </Link>
      <button type="button" onClick={onClickLogout} className="btn">
        <img
          src="https://res.cloudinary.com/prveytgn/image/upload/v1794661723/log-out-04.png"
          alt="logout button"
          className="image"
        />
      </button>
    </nav>
  )
}

export default withRouter(Navbar)

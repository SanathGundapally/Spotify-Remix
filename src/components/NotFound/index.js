import {Link} from 'react-router-dom'
import Header from '../Header'
import Navbar from '../Navbar'
import './index.css'

const NotFound = () => (
  <div className="not-found-page">
    <Navbar />
    <div className="not-found-content">
      <Header />
      <div className="not-found-elements">
        <img
          src="https://res.cloudinary.com/prveytgn/image/upload/v1794566585/Frame_153.png"
          alt="page not found"
          className="not-found-image"
        />
        <h1 className="not-found-heading">PAGE NOT FOUND</h1>
        <Link to="/" className="home-page-button">
          <button type="button">Home Page</button>
        </Link>
      </div>
    </div>
  </div>
)
export default NotFound

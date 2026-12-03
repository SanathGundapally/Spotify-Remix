import {Component} from 'react'
import Cookies from 'js-cookie'
import {ThreeDots} from 'react-loader-spinner'
import Navbar from '../Navbar'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class CategoryPlaylistsDetails extends Component {
  state = {
    view: apiStatusConstants.initial,
    item: null,
  }

  componentDidMount() {
    this.getCategoryPlaylistsData()
  }

  getCategoryPlaylistsData = async () => {
    this.setState({view: apiStatusConstants.inProgress})
    const {match} = this.props
    const {params} = match || {}
    const {id} = params || {}
    const jwtToken = Cookies.get('jwt_token')
    const url = `https://apis2.ccbp.in/spotify-clone/category-playlists/${id}`
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    try {
      const response = await fetch(url, options)
      if (response.ok) {
        const fetchedData = await response.json()
        console.log(fetchedData)

        this.setState({view: apiStatusConstants.success, item: fetchedData})
      } else {
        // Handles 404 Not Found, 401/403 Unauthorized, 500 Server Error, etc.
        this.setState({view: apiStatusConstants.failure})
      }
    } catch (error) {
      console.error('Error fetching category playlists:', error)
      this.setState({view: apiStatusConstants.failure})
    }
  }

  renderLoadingView = () => (
    <div className="playlist-details-main-container">
      <Header />
      <div className="loader-container" data-testid="loader">
        <ThreeDots color="#1db954" height="50" width="50" />
      </div>
    </div>
  )

  renderFailureview = () => (
    <div className="failure-view-container-sm-lg">
      <div className="failure-view-container-nav-header">
        <Navbar />
      </div>
      <div className="failure-view-container">
        <Header />
        <div className="failure-view-container-content">
          <img
            src="https://res.cloudinary.com/prveytgn/image/upload/v1794035404/alert-triangle.png"
            alt="alert triangle"
          />
          <p>Something went wrong. Please try again</p>
          <button type="button" onClick={this.getCategoryPlaylistsData}>
            Try Again
          </button>
        </div>
      </div>
    </div>
  )

  render() {
    const {view, item} = this.state
    const {location} = this.props
    const {name} = location.state || {}

    switch (view) {
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      case apiStatusConstants.success:
        return (
          <div className="category-details-main-container">
            <div className="category-navbar">
              <Navbar />
            </div>
            <div>
              <div className="category-container">
                <Header />
                <h1 className="category-header">{name}</h1>
                <ul className="category-list">
                  {item.playlists.items.map(each => (
                    <li key={each.id} className="category-block">
                      <img
                        src={each.images[0].url || ''}
                        alt={each.name || 'playlist cover'}
                      />
                      <div className="category-items">
                        <h1>{each.name}</h1>
                        <p>{each.tracks.total} Tracks</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )
      case apiStatusConstants.failure:
        return this.renderFailureview()
      default:
        return null
    }
  }
}

export default CategoryPlaylistsDetails

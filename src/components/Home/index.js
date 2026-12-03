import {Component, createRef} from 'react'
import {Link} from 'react-router-dom'
import {ThreeDots} from 'react-loader-spinner'
import Cookies from 'js-cookie'
import Navbar from '../Navbar'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class Home extends Component {
  state = {
    categoryView: apiStatusConstants.initial,
    featuredPlaylistsView: apiStatusConstants.initial,
    newReleasesView: apiStatusConstants.initial,
    categories: [],
    featuredPlaylists: [],
    newReleases: [],
    featuredScroll: {canScrollLeft: false, canScrollRight: false},
    categoriesScroll: {canScrollLeft: false, canScrollRight: false},
    newReleasesScroll: {canScrollLeft: false, canScrollRight: false},
  }

  featuredRef = createRef()

  categoriesRef = createRef()

  newReleasesRef = createRef()

  componentDidMount() {
    this.fetchAllData()
  }

  componentWillUnmount() {
    this.removeScrollListeners()
  }

  setupScrollListeners = () => {
    if (this.featuredRef.current) {
      this.featuredRef.current.addEventListener('scroll', () =>
        this.updateScrollState(this.featuredRef, 'featuredScroll'),
      )
    }
    if (this.categoriesRef.current) {
      this.categoriesRef.current.addEventListener('scroll', () =>
        this.updateScrollState(this.categoriesRef, 'categoriesScroll'),
      )
    }
    if (this.newReleasesRef.current) {
      this.newReleasesRef.current.addEventListener('scroll', () =>
        this.updateScrollState(this.newReleasesRef, 'newReleasesScroll'),
      )
    }
    this.updateScrollState(this.featuredRef, 'featuredScroll')
    this.updateScrollState(this.categoriesRef, 'categoriesScroll')
    this.updateScrollState(this.newReleasesRef, 'newReleasesScroll')
  }

  removeScrollListeners = () => {
    if (this.featuredRef.current) {
      this.featuredRef.current.removeEventListener('scroll', () => {})
    }
    if (this.categoriesRef.current) {
      this.categoriesRef.current.removeEventListener('scroll', () => {})
    }
    if (this.newReleasesRef.current) {
      this.newReleasesRef.current.removeEventListener('scroll', () => {})
    }
  }

  updateScrollState = (ref, stateKey) => {
    if (ref.current) {
      const {scrollLeft, scrollWidth, clientWidth} = ref.current
      const canScrollLeft = scrollLeft > 0
      const canScrollRight = Math.ceil(scrollLeft + clientWidth) < scrollWidth

      this.setState({
        [stateKey]: {canScrollLeft, canScrollRight},
      })
    }
  }

  fetchAllData = async () => {
    this.setState({
      categoryView: apiStatusConstants.inProgress,
      featuredPlaylistsView: apiStatusConstants.inProgress,
      newReleasesView: apiStatusConstants.inProgress,
    })

    const jwtToken = Cookies.get('jwt_token')
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }

    try {
      const [categoriesRes, featuredRes, newReleasesRes] =
        await Promise.allSettled([
          fetch('https://apis2.ccbp.in/spotify-clone/categories', options),
          fetch(
            'https://apis2.ccbp.in/spotify-clone/featured-playlists',
            options,
          ),
          fetch('https://apis2.ccbp.in/spotify-clone/new-releases', options),
        ])

      let categoriesList = []
      let categoryStatus = apiStatusConstants.failure
      if (categoriesRes.status === 'fulfilled' && categoriesRes.value.ok) {
        const categoriesData = await categoriesRes.value.json()
        categoriesList = categoriesData.categories.items
        categoryStatus = apiStatusConstants.success
      }

      let featuredList = []
      let featuredStatus = apiStatusConstants.failure
      if (featuredRes.status === 'fulfilled' && featuredRes.value.ok) {
        const featuredData = await featuredRes.value.json()
        featuredList = featuredData.playlists.items
        featuredStatus = apiStatusConstants.success
      }

      let newReleasesList = []
      let newReleasesStatus = apiStatusConstants.failure
      if (newReleasesRes.status === 'fulfilled' && newReleasesRes.value.ok) {
        const newReleasesData = await newReleasesRes.value.json()
        newReleasesList = newReleasesData.albums.items
        newReleasesStatus = apiStatusConstants.success
      }

      this.setState(
        {
          categories: categoriesList,
          categoryView: categoryStatus,
          featuredPlaylists: featuredList,
          featuredPlaylistsView: featuredStatus,
          newReleases: newReleasesList,
          newReleasesView: newReleasesStatus,
        },
        () => {
          this.setupScrollListeners()
        },
      )
    } catch (error) {
      this.setState({
        categoryView: apiStatusConstants.failure,
        featuredPlaylistsView: apiStatusConstants.failure,
        newReleasesView: apiStatusConstants.failure,
      })
    }
  }

  attachSingleScrollListener = (ref, stateKey) => {
    if (ref.current) {
      ref.current.addEventListener('scroll', () =>
        this.updateScrollState(ref, stateKey),
      )
      this.updateScrollState(ref, stateKey)
    }
  }

  onRetryApi = async (url, viewKey, dataKey, extractItems) => {
    this.setState({[viewKey]: apiStatusConstants.inProgress})

    const jwtToken = Cookies.get('jwt_token')
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }

    try {
      const response = await fetch(url, options)
      if (response.ok) {
        const fetchedData = await response.json()
        const items = extractItems(fetchedData) || []

        this.setState(
          {
            [dataKey]: items,
            [viewKey]: apiStatusConstants.success,
          },
          () => {
            if (viewKey === 'featuredPlaylistsView') {
              this.attachSingleScrollListener(
                this.featuredRef,
                'featuredScroll',
              )
            } else if (viewKey === 'categoryView') {
              this.attachSingleScrollListener(
                this.categoriesRef,
                'categoriesScroll',
              )
            } else if (viewKey === 'newReleasesView') {
              this.attachSingleScrollListener(
                this.newReleasesRef,
                'newReleasesScroll',
              )
            }
          },
        )
      } else {
        this.setState({[viewKey]: apiStatusConstants.failure})
      }
    } catch (error) {
      this.setState({[viewKey]: apiStatusConstants.failure})
    }
  }

  scrollCarousel = (ref, direction) => {
    if (ref.current) {
      const scrollAmount = 300
      ref.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      })
    }
  }

  inProgressView = () => (
    <div className="loader-container" data-testid="loader">
      <ThreeDots color="#1db954" height="50" width="50" />
    </div>
  )

  failureView = onRetry => (
    <div className="home-failure-view-container">
      <img
        src="https://res.cloudinary.com/prveytgn/image/upload/v1794035404/alert-triangle.png"
        alt="failure view"
      />
      <p>Something went wrong. Please try again</p>
      <button type="button" onClick={onRetry}>
        Try Again
      </button>
    </div>
  )

  renderSpecificView = (apiStatus, successViewContent, onRetry) => {
    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return this.inProgressView()
      case apiStatusConstants.success:
        return successViewContent()
      case apiStatusConstants.failure:
        return this.failureView(onRetry)
      default:
        return null
    }
  }

  render() {
    const {
      categories,
      categoryView,
      featuredPlaylists,
      featuredPlaylistsView,
      newReleases,
      newReleasesView,
      featuredScroll,
      categoriesScroll,
      newReleasesScroll,
    } = this.state

    return (
      <div className="container">
        <div className="nav-header">
          <Navbar />
        </div>

        <div className="home-content-container">
          <h1>Editor's Picks</h1>
          {this.renderSpecificView(
            featuredPlaylistsView,
            () => (
              <div className="carousel-section">
                <div className="carousel-container">
                  {featuredScroll.canScrollLeft && (
                    <button
                      type="button"
                      className="carousel-button prev"
                      onClick={() =>
                        this.scrollCarousel(this.featuredRef, 'left')
                      }
                    >
                      &#10094;
                    </button>
                  )}
                  <ul className="align-horizontally" ref={this.featuredRef}>
                    {featuredPlaylists.map(each => (
                      <li key={each.id}>
                        <Link
                          className="link"
                          to={{
                            pathname: `/playlist/${each.id}`,
                            state: {name: each.name},
                          }}
                        >
                          <img
                            src={each.images[0].url}
                            alt="featured playlists"
                          />
                          <p>{each.name}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {featuredScroll.canScrollRight && (
                    <button
                      type="button"
                      className="carousel-button next"
                      onClick={() =>
                        this.scrollCarousel(this.featuredRef, 'right')
                      }
                    >
                      &#10095;
                    </button>
                  )}
                </div>
              </div>
            ),
            () =>
              this.onRetryApi(
                'https://apis2.ccbp.in/spotify-clone/featured-playlists',
                'featuredPlaylistsView',
                'featuredPlaylists',
                data => data.playlists.items,
              ),
          )}
          <h1>Genres & Moods</h1>
          {this.renderSpecificView(
            categoryView,
            () => (
              <div className="carousel-section">
                <div className="carousel-container">
                  {categoriesScroll.canScrollLeft && (
                    <button
                      type="button"
                      className="carousel-button prev"
                      onClick={() =>
                        this.scrollCarousel(this.categoriesRef, 'left')
                      }
                    >
                      &#10094;
                    </button>
                  )}
                  <ul className="align-horizontally" ref={this.categoriesRef}>
                    {categories.map(each => (
                      <li key={each.id}>
                        <Link
                          className="link"
                          to={{
                            pathname: `/category/${each.id}/playlists`,
                            state: {name: each.name},
                          }}
                        >
                          <img src={each.icons[0].url} alt="category" />
                          <p>{each.name}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {categoriesScroll.canScrollRight && (
                    <button
                      type="button"
                      className="carousel-button next"
                      onClick={() =>
                        this.scrollCarousel(this.categoriesRef, 'right')
                      }
                    >
                      &#10095;
                    </button>
                  )}
                </div>
              </div>
            ),
            () =>
              this.onRetryApi(
                'https://apis2.ccbp.in/spotify-clone/categories',
                'categoryView',
                'categories',
                data => data.categories.items,
              ),
          )}

          <h1>New Releases</h1>
          {this.renderSpecificView(
            newReleasesView,
            () => (
              <div className="carousel-section">
                <div className="carousel-container">
                  {newReleasesScroll.canScrollLeft && (
                    <button
                      type="button"
                      className="carousel-button prev"
                      onClick={() =>
                        this.scrollCarousel(this.newReleasesRef, 'left')
                      }
                    >
                      &#10094;
                    </button>
                  )}
                  <ul className="align-horizontally" ref={this.newReleasesRef}>
                    {newReleases.map(each => (
                      <li key={each.id}>
                        <Link
                          className="link"
                          to={{
                            pathname: `/album/${each.id}`,
                            state: {name: each.name},
                          }}
                        >
                          <img
                            src={each.images[0].url}
                            alt="new release album"
                          />
                          <p>{each.name}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {newReleasesScroll.canScrollRight && (
                    <button
                      type="button"
                      className="carousel-button next"
                      onClick={() =>
                        this.scrollCarousel(this.newReleasesRef, 'right')
                      }
                    >
                      &#10095;
                    </button>
                  )}
                </div>
              </div>
            ),
            () =>
              this.onRetryApi(
                'https://apis2.ccbp.in/spotify-clone/new-releases',
                'newReleasesView',
                'newReleases',
                data => data.albums.items,
              ),
          )}
        </div>
      </div>
    )
  }
}

export default Home

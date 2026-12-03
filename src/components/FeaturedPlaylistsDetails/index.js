import {formatDistanceToNow, parseISO} from 'date-fns'
import {Component, createRef} from 'react'
import Cookies from 'js-cookie'
import {ThreeDots} from 'react-loader-spinner'
import {CiPlay1, CiPause1} from 'react-icons/ci'
import {HiVolumeUp, HiVolumeOff} from 'react-icons/hi'
import Header from '../Header'
import Navbar from '../Navbar'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class FeaturedPlaylistsDetails extends Component {
  state = {
    view: apiStatusConstants.initial,
    item: null,
    songObject: null,
    currentTrackIndex: null,
    isPlaying: true,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
    playbackRate: 1,
  }

  audioRef = createRef()

  timerId = null

  componentDidMount() {
    this.getFeaturedPlaylistsData()
  }

  componentWillUnmount() {
    if (this.timerId) {
      clearTimeout(this.timerId)
    }
  }

  getFeaturedPlaylistsData = async () => {
    this.setState({view: apiStatusConstants.inProgress})
    const {match} = this.props
    const {params} = match
    const {id} = params
    const jwtToken = Cookies.get('jwt_token')
    const url = `https://apis2.ccbp.in/spotify-clone/playlists-details/${id}`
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
        this.setState({view: apiStatusConstants.failure})
      }
    } catch (error) {
      this.setState({view: apiStatusConstants.failure})
    }
  }

  playSongByIndex = index => {
    if (this.timerId) {
      clearTimeout(this.timerId)
    }

    const {item} = this.state
    const tracks = item.tracks.items
    if (index >= 0 && index < tracks.length) {
      const songDetails = tracks[index]
      const songData = {
        image: item.images && item.images.length > 0 ? item.images[0].url : '',
        songName: songDetails.track.name,
        artists: songDetails.track.artists
          .map(artist => artist.name)
          .join(', '),
        song: songDetails.track.preview_url,
      }
      this.setState(
        {
          songObject: songData,
          currentTrackIndex: index,
          isPlaying: true,
          currentTime: 0,
        },
        () => {
          const {playbackRate} = this.state
          if (this.audioRef.current) {
            this.audioRef.current.playbackRate = playbackRate
            this.audioRef.current.load()
            this.audioRef.current.play()
          }
        },
      )
    }
  }

  handleSongEnded = () => {
    const {item, currentTrackIndex} = this.state
    const tracks = item.tracks.items
    const nextIndex = (currentTrackIndex + 1) % tracks.length

    this.timerId = setTimeout(() => {
      this.playSongByIndex(nextIndex)
    }, 3000)
  }

  togglePlayPause = () => {
    const {isPlaying} = this.state
    if (!this.audioRef.current) return

    if (isPlaying) {
      this.audioRef.current.pause()
    } else {
      this.audioRef.current.play()
    }
    this.setState({isPlaying: !isPlaying})
  }

  handleTimeUpdate = () => {
    if (this.audioRef.current) {
      this.setState({
        currentTime: this.audioRef.current.currentTime,
        duration: this.audioRef.current.duration || 0,
      })
    }
  }

  handleSeekChange = event => {
    const newTime = parseFloat(event.target.value)
    if (this.audioRef.current) {
      this.audioRef.current.currentTime = newTime
    }
    this.setState({currentTime: newTime})
  }

  handleVolumeChange = event => {
    const newVolume = parseFloat(event.target.value)
    if (this.audioRef.current) {
      this.audioRef.current.volume = newVolume
      this.audioRef.current.muted = newVolume === 0
    }
    this.setState({volume: newVolume, isMuted: newVolume === 0})
  }

  handleVolumeToggle = () => {
    const {isMuted} = this.state
    if (this.audioRef.current) {
      this.audioRef.current.muted = !isMuted
    }
    this.setState({isMuted: !isMuted})
  }

  formatDuration = secondsInput => {
    const totalSeconds = Math.floor(secondsInput || 0)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const formattedSeconds = seconds < 10 ? `0${seconds}` : seconds
    return `${minutes}:${formattedSeconds}`
  }

  formatDurationMs = ms => {
    const totalSeconds = Math.floor((ms || 0) / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const formattedSeconds = seconds < 10 ? `0${seconds}` : seconds
    return `${minutes}:${formattedSeconds}`
  }

  getDuration = postDate => {
    if (!postDate) return ''
    const formattedDate = formatDistanceToNow(parseISO(postDate), {
      addSuffix: true,
    })
    return formattedDate.replace(/almost/g, '').trim()
  }

  renderLoadingView = () => (
    <div className="playlist-details-main-container">
      <Header />
      <div className="loader-container" data-testid="loader">
        <ThreeDots color="#1db954" height="50" width="50" />
      </div>
    </div>
  )

  renderFailureView = () => (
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
          <button type="button" onClick={this.getFeaturedPlaylistsData}>
            Try Again
          </button>
        </div>
      </div>
    </div>
  )

  renderSuccessView = () => {
    const {
      item,
      songObject,
      currentTrackIndex,
      isPlaying,
      currentTime,
      duration,
      volume,
      isMuted,
    } = this.state

    const bannerImage =
      item.images && item.images.length > 0 ? item.images[0].url : ''

    return (
      <div className="playlist-details-main-container">
        {songObject && (
          <audio
            ref={this.audioRef}
            src={songObject.song}
            onTimeUpdate={this.handleTimeUpdate}
            onEnded={this.handleSongEnded}
            onPlay={() => this.setState({isPlaying: true})}
            onPause={() => this.setState({isPlaying: false})}
          />
        )}

        <div className="featured-playlist-layout">
          <aside className="sidebar-nav-wrapper">
            <Navbar />
          </aside>

          <main className="playlist-container">
            <Header />

            <section className="playlist-banner">
              <img src={bannerImage} alt="playlist banner" />
              <div className="banner-description">
                <p className="banner-tag">Editor&apos;s picks</p>
                <h1>{item.name}</h1>
                <p className="playlist-description">{item.description}</p>
              </div>
            </section>

            <div className="columns">
              <p>#</p>
              <p>Track</p>
              <p>Album</p>
              <p>Time</p>
              <p>Artist</p>
              <p>Added</p>
            </div>
            <hr className="tracks-divider" />

            <ul className="tracks-list">
              {item.tracks.items.map((each, index) => {
                const isCurrentTrack = currentTrackIndex === index
                const artistsText = each.track.artists
                  .map(artist => artist.name)
                  .join(', ')

                return (
                  <li
                    key={each.track.id}
                    className={`track-item ${
                      isCurrentTrack ? 'active-track' : ''
                    }`}
                    onClick={() => this.playSongByIndex(index)}
                  >
                    <div className="content">
                      <div className="rows">
                        <p className="lg">{index + 1}</p>
                        <p>{each.track.name}</p>
                        <p className="lg">{each.track.album.name}</p>
                        <p className="lg">
                          {this.formatDurationMs(each.track.duration_ms)}
                        </p>
                        <p className="artist-text">{artistsText}</p>
                        <p className="lg">{this.getDuration(each.added_at)}</p>
                      </div>
                      <div>
                        <p className="sm">
                          {this.formatDurationMs(each.track.duration_ms)}
                        </p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </main>
        </div>

        {songObject && (
          <footer className="player-footer">
            <div className="footer-song-info">
              <img src={songObject.image} alt="song thumbnail" />
              <div className="footer-text-container">
                <h1 className="footer-song-title">{songObject.songName}</h1>
                <p className="footer-song-artists">{songObject.artists}</p>
              </div>
            </div>

            <div className="footer-controls-container">
              <button
                type="button"
                onClick={this.togglePlayPause}
                className="play-pause-btn"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <CiPause1 size={24} /> : <CiPlay1 size={24} />}
              </button>

              <div className="song-time-tracker">
                <span>{this.formatDuration(currentTime)}</span>
                <span> / </span>
                <span>{this.formatDuration(duration)}</span>
              </div>

              <div className="timedurationrate-container">
                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  step="0.1"
                  value={currentTime}
                  onChange={this.handleSeekChange}
                  className="timedurationrate-slider"
                />
              </div>
            </div>

            <div className="volume-container">
              <button
                type="button"
                onClick={this.handleVolumeToggle}
                className="volume-btn"
                aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <HiVolumeOff size={22} />
                ) : (
                  <HiVolumeUp size={22} />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={this.handleVolumeChange}
                className="volume-slider"
              />
              <span className="volumerate-text">
                {Math.round((isMuted ? 0 : volume) * 100)}%
              </span>
            </div>
          </footer>
        )}
      </div>
    )
  }

  render() {
    const {view} = this.state

    switch (view) {
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()

      case apiStatusConstants.success:
        return this.renderSuccessView()

      case apiStatusConstants.failure:
        return this.renderFailureView()

      default:
        return null
    }
  }
}

export default FeaturedPlaylistsDetails

import './App.css'

// write your code here
import {Route, Switch, Redirect} from 'react-router-dom'
import LoginForm from './components/LoginForm'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './components/Home'
import NotFound from './components/NotFound'
import FeaturedPlaylistsDetails from './components/FeaturedPlaylistsDetails'
import NewReleasesPlaylistsDetails from './components/NewReleasesPlaylistsDetails'
import CategoryPlaylistsDetails from './components/CategoryPlaylistsDetails'

const App = () => (
  <Switch>
    <Route exact path="/login" component={LoginForm} />
    <ProtectedRoute exact path="/" component={Home} />
    <ProtectedRoute
      exact
      path="/playlist/:id"
      component={FeaturedPlaylistsDetails}
    />
    <ProtectedRoute
      exact
      path="/album/:id"
      component={NewReleasesPlaylistsDetails}
    />
    <ProtectedRoute
      exact
      path="/category/:id/playlists"
      component={CategoryPlaylistsDetails}
    />
    <Route path="/not-found" component={NotFound} />
    <Redirect to="not-found" />
  </Switch>
)
export default App

import {withRouter} from 'react-router-dom'
import './index.css'

const Header = props => {
  const replace = () => {
    const {history} = props
    history.replace('/')
  }

  return (
    <button type="button" className="header-button" onClick={replace}>
      Back
    </button>
  )
}
export default withRouter(Header)

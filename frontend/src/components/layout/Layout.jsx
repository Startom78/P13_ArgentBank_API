import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Header from '../header/Header'
import Footer from '../footer/Footer'
import { fetchUserProfile } from '../../store/authSlice'

function Layout() {
  const dispatch = useDispatch()
  const { token, user, status } = useSelector((state) => state.auth)

  // Si un token est présent (connexion ou rechargement de page) mais pas encore le profil, on le récupère
  useEffect(() => {
    if (token && !user && status === 'idle') {
      dispatch(fetchUserProfile())
    }
  }, [token, user, status, dispatch])

  return (
    // structure commune à toutes les pages : header, contenu de la page, footer
    <>
      <Header />
      <main className="main">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

export default Layout

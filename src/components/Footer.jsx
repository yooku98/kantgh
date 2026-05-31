import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="brand">
            Kant<span>gh</span>
          </span>
          <p className="muted">
            Accra's home for sneakers & shoes. Order via WhatsApp, delivered across the city.
          </p>
        </div>

        <div className="footer-col">
          <h4>Shop</h4>
          <Link to="/catalogue">All shoes</Link>
          <Link to="/catalogue?category=sneakers">Sneakers</Link>
          <Link to="/catalogue?category=running">Running</Link>
          <Link to="/catalogue?category=basketball">Basketball</Link>
        </div>

        <div className="footer-col">
          <h4>Kantgh</h4>
          <a href="#vendors">Sell with us</a>
          <a href="#delivery">Delivery (Yango)</a>
          <a href="#contact">Contact</a>
        </div>
      </div>

      <div className="footer-bar">
        <div className="container">
          <span>© {new Date().getFullYear()} Kantgh · Made in Accra 🇬🇭</span>
        </div>
      </div>
    </footer>
  )
}

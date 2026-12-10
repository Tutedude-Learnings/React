import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { formatOrderDate, formatOrderPrice, getOrdersForUser, ORDER_STATUS_NAMES } from '../data/orders.js'

function WorkspaceMissing({ title, description }) {
  return (
    <div className="workspace-page">
      <header className="page-header">
        <h1 tabIndex={-1}>{title}</h1>
      </header>
      <section className="panel empty-state">
        <p>{description}</p>
        <Link className="button button--secondary" to="/dashboard">Back to dashboard</Link>
      </section>
    </div>
  )
}

function AccountDetails({ user, showId = false }) {
  return (
    <dl className="workspace-details">
      <div><dt>Name</dt><dd>{user.name}</dd></div>
      <div><dt>Email</dt><dd>{user.email}</dd></div>
      {showId && <div><dt>Account ID</dt><dd>{user.id}</dd></div>}
    </dl>
  )
}

function OrderStatus({ status }) {
  return <span className="order-status" data-status={status}>{ORDER_STATUS_NAMES[status]}</span>
}

function OrderDate({ value }) {
  return <time dateTime={value}>{formatOrderDate(value)}</time>
}

export function Dashboard() {
  const { user } = useAuth()
  const orders = getOrdersForUser(user.id)
  const profilePath = `/profile/${encodeURIComponent(user.id)}`

  return (
    <div className="workspace-page">
      <header className="page-header">
        <h1 tabIndex={-1}>Dashboard</h1>
      </header>
      <div className="workspace-grid">
        <section className="panel workspace-orders" aria-labelledby="workspace-orders-title">
          <header className="workspace-panel-header">
            <h2 id="workspace-orders-title">Demo orders</h2>
            <p>{orders.length} orders</p>
          </header>
          <ul className="workspace-order-list" role="list">
            {orders.map((order) => (
              <li className="workspace-order-row" key={order.id}>
                <div className="workspace-order-info">
                  <h3>{order.name}</h3>
                  <p className="workspace-order-meta">{order.id} <span aria-hidden="true">·</span> <OrderDate value={order.date} /></p>
                </div>
                <OrderStatus status={order.status} />
                <strong className="workspace-order-price">{formatOrderPrice(order.total)}</strong>
                <Link className="button button--secondary" to={`/order/${order.id}`} aria-label={`View order ${order.id}`}>
                  View order
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <aside className="panel workspace-account" aria-labelledby="workspace-account-title">
          <h2 id="workspace-account-title">Your account</h2>
          <AccountDetails user={user} />
          <Link className="button button--secondary" to={profilePath}>View profile</Link>
        </aside>
      </div>
    </div>
  )
}

export function Profile() {
  const { user } = useAuth()
  const { userId } = useParams()

  if (userId !== undefined && userId !== String(user.id)) {
    return <WorkspaceMissing title="Profile not found" description="Only your own profile is available in this workspace." />
  }

  return (
    <div className="workspace-page">
      <header className="page-header">
        <h1 tabIndex={-1}>Profile</h1>
      </header>
      <section className="panel workspace-account" aria-labelledby="profile-details-title">
        <h2 id="profile-details-title">Account details</h2>
        <AccountDetails user={user} showId />
        <div className="workspace-actions">
          <Link className="button button--secondary" to="/dashboard">Back to dashboard</Link>
        </div>
      </section>
    </div>
  )
}

export function OrderDetails() {
  const { user } = useAuth()
  const { orderId } = useParams()
  const order = getOrdersForUser(user.id).find((record) => record.id === orderId && record.userId === user.id)

  if (!order) {
    return <WorkspaceMissing title="Order not found" description="Choose an order from your dashboard to view its details." />
  }

  return (
    <div className="workspace-page">
      <header className="page-header">
        <p className="eyebrow">Order {order.id}</p>
        <h1 tabIndex={-1}>{order.name}</h1>
      </header>
      <div className="workspace-grid">
        <section className="panel workspace-orders" aria-labelledby="order-items-title">
          <header className="workspace-panel-header">
            <h2 id="order-items-title">Order items</h2>
          </header>
          <ul className="workspace-detail-list" role="list">
            {order.items.map((item) => (
              <li className="workspace-detail-row" key={item.id}>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.quantity} × {formatOrderPrice(item.price)}</p>
                </div>
                <strong className="workspace-order-price">{formatOrderPrice(item.total)}</strong>
              </li>
            ))}
          </ul>
        </section>
        <aside className="panel workspace-account" aria-labelledby="order-summary-title">
          <h2 id="order-summary-title">Order summary</h2>
          <dl className="workspace-details">
            <div><dt>Status</dt><dd><OrderStatus status={order.status} /></dd></div>
            <div><dt>Order date</dt><dd><OrderDate value={order.date} /></dd></div>
            <div><dt>Total</dt><dd className="workspace-order-price">{formatOrderPrice(order.total)}</dd></div>
          </dl>
          <div className="workspace-actions">
            <Link className="button button--secondary" to="/dashboard">Back to dashboard</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

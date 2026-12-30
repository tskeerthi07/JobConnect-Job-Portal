
import { useEffect, useState } from 'react'
import './CandidateDashboard.css'

function CandidateDashboard({
  candidateEmail,
  onLogout,
  onBrowseJobs
}) {

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const API_URL = 'http://localhost:8080/api/candidates/my-applications'

  // Fetch candidate applications
  const fetchApplications = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(API_URL, {
        method: 'GET',
        credentials: 'include'
      })

      if (!response.ok) {
        throw new Error(
          'Unable to load applications. Please login again.'
        )
      }

      const data = await response.json()
      setApplications(Array.isArray(data) ? data : [])

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Load applications when dashboard opens
  useEffect(() => {
    fetchApplications()
  }, [])

  // Logout candidate
  const handleLogout = () => {
    if (typeof onLogout === 'function') {
      onLogout()
    } else {
      console.error('Logout function was not received from App.jsx')
      alert('Logout is currently unavailable. Please try again.')
    }
  }

  // Browse jobs
  const handleBrowseJobs = () => {
    if (typeof onBrowseJobs === 'function') {
      onBrowseJobs()
    } else {
      console.error('Browse Jobs function was not received from App.jsx')
      alert('Browse Jobs is currently unavailable.')
    }
  }

  // Application statistics
  const pending = applications.filter(
    app => app.status?.toLowerCase() === 'pending'
  ).length

  const accepted = applications.filter(
    app => app.status?.toLowerCase() === 'accepted'
  ).length

  const rejected = applications.filter(
    app => app.status?.toLowerCase() === 'rejected'
  ).length

  return (
    <div className="candidate-dashboard">

      {/* Header */}
      <header className="candidate-dashboard-header">

        <div>
          <h2>JobConnect</h2>
          <p>Candidate Dashboard</p>
        </div>

        <div className="candidate-dashboard-actions">

          <button
            type="button"
            onClick={handleBrowseJobs}
            className="candidate-browse-jobs"
          >
            Browse Jobs
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="candidate-logout"
          >
            Logout
          </button>

        </div>

      </header>

      <main className="candidate-dashboard-content">

        {/* Welcome section */}
        <section className="candidate-welcome">

          <div>
            <span>MY ACCOUNT</span>
            <h1>Welcome Back!</h1>
            <p>{candidateEmail}</p>
            <p>Track your job applications in one place.</p>
          </div>

        </section>

        {/* Statistics */}
        <section className="candidate-stats">

          <div className="candidate-stat-card">
            <h3>Total Applications</h3>
            <h1>{applications.length}</h1>
          </div>

          <div className="candidate-stat-card">
            <h3>Pending</h3>
            <h1>{pending}</h1>
          </div>

          <div className="candidate-stat-card">
            <h3>Accepted</h3>
            <h1>{accepted}</h1>
          </div>

          <div className="candidate-stat-card">
            <h3>Rejected</h3>
            <h1>{rejected}</h1>
          </div>

        </section>

        {/* Applications section */}
        <section className="candidate-applications">

          <div className="candidate-section-heading">

            <div>
              <h2>My Applications</h2>
              <p>
                Check the status of your submitted applications.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchApplications}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>

          </div>

          {/* Loading */}
          {loading && (
            <p>Loading your applications...</p>
          )}

          {/* Error */}
          {error && (
            <div className="candidate-error">
              {error}
            </div>
          )}

          {/* Empty applications */}
          {!loading && !error && applications.length === 0 && (
            <div className="candidate-empty">
              <h3>No applications yet</h3>
              <p>
                Once you apply for a job, it will appear here.
              </p>

              <button
                type="button"
                onClick={handleBrowseJobs}
                className="candidate-browse-jobs"
              >
                Explore Jobs
              </button>
            </div>
          )}

          {/* Applications table */}
          {!loading && !error && applications.length > 0 && (

            <div className="candidate-table-wrapper">

              <table className="candidate-table">

                <thead>
                  <tr>
                    <th>Application ID</th>
                    <th>Job ID</th>
                    <th>Applicant Name</th>
                    <th>Resume</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {applications.map(app => (

                    <tr key={app.id}>

                      <td>#{app.id}</td>

                      <td>{app.jobId}</td>

                      <td>{app.fullName}</td>

                      <td>
                        {app.resumeFileName || 'Not uploaded'}
                      </td>

                      <td>
                        <span
                          className={`candidate-status ${
                            app.status?.toLowerCase() || ''
                          }`}
                        >
                          {app.status || 'Unknown'}
                        </span>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

    </div>
  )
}

export default CandidateDashboard

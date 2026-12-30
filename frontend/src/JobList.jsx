
import { useEffect, useState } from 'react'
import './JobList.css'

function JobList({ onApply }) {

  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/jobs')

      if (!response.ok) {
        throw new Error('Unable to load jobs.')
      }

      const data = await response.json()
      setJobs(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filteredJobs = jobs.filter(job =>
    `${job.title || ''} ${job.company || ''} ${job.location || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="job-list-page">

      <header className="job-list-header">
        <h1>Explore Opportunities</h1>
        <p>Find the right job and take the next step in your career.</p>
      </header>

      <div className="job-list-search">
        <input
          type="text"
          placeholder="Search by job title, company or location..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <main className="job-list-container">

        {loading && <p className="job-list-message">Loading jobs...</p>}

        {error && <p className="job-list-error">{error}</p>}

        {!loading && !error && filteredJobs.length === 0 && (
          <p className="job-list-message">No jobs found.</p>
        )}

        <div className="job-list-grid">
          {filteredJobs.map(job => (
            <div className="job-list-card" key={job.id}>

              <h2>{job.title}</h2>

              <h3>{job.company}</h3>

              <p>Location: {job.location}</p>

              <p>Salary: {job.salary || 'Not specified'}</p>

              <p className="job-list-description">
                {job.description}
              </p>

              <button onClick={() => onApply(job)}>
                Apply Now
              </button>

            </div>
          ))}
        </div>

      </main>
    </div>
  )
}

export default JobList

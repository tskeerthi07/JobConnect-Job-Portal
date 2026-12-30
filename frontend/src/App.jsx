
import { useEffect, useState } from 'react'
import './App.css'

import AdminDashboard from './AdminDashboard'
import AdminLogin from './AdminLogin'
import CandidateRegister from './CandidateRegister'
import CandidateLogin from './CandidateLogin'
import CandidateDashboard from './CandidateDashboard'

function App() {
  const API_URL = 'http://localhost:8080/api/jobs'
  const APPLICATION_URL = 'http://localhost:8080/api/applications'
  const RESUME_URL = 'http://localhost:8080/api/resumes/upload'

  const [showAdmin, setShowAdmin] = useState(false)
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')

  const [candidatePage, setCandidatePage] = useState('')
  const [candidateEmail, setCandidateEmail] = useState('')

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [locationFilter, setLocationFilter] = useState('All')

  const emptyForm = {
    title: '',
    company: '',
    location: '',
    salary: '',
    jobType: '',
    workMode: ''
  }

  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [selectedJob, setSelectedJob] = useState(null)

  const [applicationForm, setApplicationForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    coverLetter: ''
  })

  const [resumeFile, setResumeFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const fetchJobs = async () => {
    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to fetch jobs')
      }

      const data = await response.json()
      setJobs(data)
      setError('')
    } catch (err) {
      console.error(err)
      setError('Cannot connect to backend. Check Spring Boot.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  useEffect(() => {
    const checkAdminLogin = async () => {
      try {
        const response = await fetch(
          'http://localhost:8080/api/admin/check',
          { credentials: 'include' }
        )

        if (!response.ok) return

        const data = await response.json()

        if (data.authenticated) {
          setIsAdminLoggedIn(true)
          setAdminEmail(data.email || '')
        }
      } catch (err) {
        console.log('Admin session check failed')
      }
    }

    checkAdminLogin()
  }, [])

  useEffect(() => {
    let active = true

    const checkCandidateLogin = async () => {
      try {
        const response = await fetch(
          'http://localhost:8080/api/candidates/check',
          { credentials: 'include' }
        )

        if (!response.ok) return

        const data = await response.json()

        if (active && data.authenticated && data.email) {
          setCandidateEmail(data.email)
          setCandidatePage('dashboard')
        }
      } catch (err) {
        console.log('Candidate session check failed')
      }
    }

    checkCandidateLogin()

    return () => {
      active = false
    }
  }, [])

  const handleCandidateLogin = (email) => {
    setCandidateEmail(email)
    setCandidatePage('dashboard')
    alert('Welcome to JobConnect!')
  }

  const handleCandidateLogout = async () => {
    try {
      const response = await fetch(
        'http://localhost:8080/api/candidates/logout',
        {
          method: 'POST',
          credentials: 'include'
        }
      )

      if (!response.ok) {
        throw new Error(`Logout failed: ${response.status}`)
      }

      setCandidateEmail('')
      setCandidatePage('')
      setSelectedJob(null)
      setResumeFile(null)

      setApplicationForm({
        fullName: '',
        email: '',
        phone: '',
        coverLetter: ''
      })

      alert('Candidate logged out successfully!')
    } catch (err) {
      console.error('Candidate logout error:', err)
      alert('Unable to logout. Please check the backend connection.')
    }
  }

  const handleAdminLogout = async () => {
    try {
      const response = await fetch(
        'http://localhost:8080/api/admin/logout',
        {
          method: 'POST',
          credentials: 'include'
        }
      )

      if (!response.ok) {
        throw new Error('Admin logout failed')
      }
    } catch (err) {
      console.log('Admin logout request failed:', err)
    } finally {
      setIsAdminLoggedIn(false)
      setAdminEmail('')
      setShowAdmin(false)
      setForm(emptyForm)
      setEditId(null)
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      (job.title || '').toLowerCase().includes(searchText) ||
      (job.company || '').toLowerCase().includes(searchText)

    const matchesLocation =
      locationFilter === 'All' ||
      (job.location || '').toLowerCase() === locationFilter.toLowerCase()

    return matchesSearch && matchesLocation
  })

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isAdminLoggedIn) {
      alert('Please login as Admin to manage jobs.')
      setShowAdmin(true)
      return
    }

    const jobData = {
      ...form,
      salary: Number(form.salary)
    }

    try {
      const response = await fetch(
        editId ? `${API_URL}/${editId}` : API_URL,
        {
          method: editId ? 'PUT' : 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(jobData)
        }
      )

      if (response.status === 401 || response.status === 403) {
        throw new Error('Admin session expired. Please login again.')
      }

      if (!response.ok) {
        throw new Error('Unable to save job.')
      }

      alert(editId ? 'Job updated successfully!' : 'Job added successfully!')

      setForm(emptyForm)
      setEditId(null)
      fetchJobs()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleEdit = (job) => {
    if (!isAdminLoggedIn) {
      alert('Please login as Admin first.')
      setShowAdmin(true)
      return
    }

    setForm({
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      salary: job.salary || '',
      jobType: job.jobType || '',
      workMode: job.workMode || ''
    })

    setEditId(job.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!isAdminLoggedIn) {
      alert('Please login as Admin first.')
      setShowAdmin(true)
      return
    }

    if (!window.confirm('Are you sure you want to delete this job?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (!response.ok) {
        throw new Error('Unable to delete job.')
      }

      alert('Job deleted successfully!')
      fetchJobs()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleApply = (job) => {
    if (!candidateEmail) {
      alert('Please login as a candidate to apply for jobs.')
      setCandidatePage('login')
      return
    }

    setSelectedJob(job)

    setApplicationForm({
      fullName: '',
      email: candidateEmail,
      phone: '',
      coverLetter: ''
    })

    setResumeFile(null)
    setCandidatePage('browse')
  }

  const handleApplicationChange = (e) => {
    setApplicationForm({
      ...applicationForm,
      [e.target.name]: e.target.value
    })
  }

  const handleApplicationSubmit = async (e) => {
    e.preventDefault()

    if (!candidateEmail) {
      alert('Please login first.')
      setCandidatePage('login')
      return
    }

    if (!resumeFile) {
      alert('Please select your PDF resume.')
      return
    }

    if (!resumeFile.name.toLowerCase().endsWith('.pdf')) {
      alert('Only PDF files are allowed.')
      return
    }

    if (resumeFile.size > 5 * 1024 * 1024) {
      alert('Resume size must be less than 5 MB.')
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', resumeFile)

      const uploadResponse = await fetch(RESUME_URL, {
        method: 'POST',
        credentials: 'include',
        body: formData
      })

      if (!uploadResponse.ok) {
        throw new Error('Resume upload failed.')
      }

      const uploadData = await uploadResponse.json()

      if (!uploadData.fileName) {
        throw new Error('Resume filename was not returned by backend.')
      }

      const applicationData = {
        ...applicationForm,
        email: candidateEmail,
        jobId: selectedJob.id,
        resumeFileName: uploadData.fileName
      }

      const applicationResponse = await fetch(APPLICATION_URL, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(applicationData)
      })

      if (!applicationResponse.ok) {
        throw new Error('Application submission failed.')
      }

      alert('Your application has been submitted successfully!')

      setSelectedJob(null)
      setResumeFile(null)

      setApplicationForm({
        fullName: '',
        email: candidateEmail,
        phone: '',
        coverLetter: ''
      })

      setCandidatePage('dashboard')
    } catch (err) {
      alert(err.message)
    } finally {
      setUploading(false)
    }
  }

  if (candidatePage === 'register') {
    return (
      <CandidateRegister
        onBack={() => setCandidatePage('')}
        onLogin={() => setCandidatePage('login')}
      />
    )
  }

  if (candidatePage === 'login') {
    return (
      <CandidateLogin
        onBack={() => setCandidatePage('')}
        onRegister={() => setCandidatePage('register')}
        onLoginSuccess={handleCandidateLogin}
      />
    )
  }

  if (candidatePage === 'dashboard') {
    return (
      <CandidateDashboard
        candidateEmail={candidateEmail}
        onLogout={handleCandidateLogout}
        onBrowseJobs={() => setCandidatePage('browse')}
      />
    )
  }

  if (showAdmin && !isAdminLoggedIn) {
    return (
      <AdminLogin
        onLogin={(email) => {
          setAdminEmail(email)
          setIsAdminLoggedIn(true)
        }}
      />
    )
  }

  if (showAdmin && isAdminLoggedIn) {
    return <AdminDashboard />
  }

  return (
    <div className="app-container">

      <nav className="navbar">
        <div className="logo">
          Job<span>Connect</span>
        </div>

        <div className="nav-links">
          <button onClick={() => {
            setCandidatePage('')
            setShowAdmin(false)
          }}>
            Home
          </button>

          {candidateEmail ? (
            <>
              <span>Welcome, {candidateEmail}</span>
              <button onClick={() => setCandidatePage('dashboard')}>
                My Dashboard
              </button>
              <button onClick={handleCandidateLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setCandidatePage('login')}>
                Candidate Login
              </button>
              <button onClick={() => setCandidatePage('register')}>
                Register
              </button>
            </>
          )}

          <button onClick={() => setShowAdmin(true)}>
            Admin
          </button>
        </div>
      </nav>

      <section className="hero-section">
        <h1>Find Your Dream Job</h1>
        <p>
          Discover opportunities, connect with companies and build your career.
        </p>
        <button onClick={() => {
          document.getElementById('jobs-section')?.scrollIntoView({
            behavior: 'smooth'
          })
        }}>
          Explore Jobs
        </button>
      </section>

      <section className="jobs-section" id="jobs-section">
        <h2>Explore Available Jobs</h2>
        <p>Find the right opportunity for your future.</p>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search job title or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
          >
            <option value="All">All Locations</option>

            {[...new Set(
              jobs.map((job) => job.location).filter(Boolean)
            )].map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        {loading && <p>Loading jobs...</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading && !error && filteredJobs.length === 0 && (
          <p>No jobs found.</p>
        )}

        <div className="jobs-grid">
          {filteredJobs.map((job) => (
            <div className="job-card" key={job.id}>
              <h3>{job.title}</h3>
              <p><strong>Company:</strong> {job.company}</p>
              <p><strong>Location:</strong> {job.location}</p>
              <p><strong>Salary:</strong> ₹{job.salary}</p>
              <p><strong>Job Type:</strong> {job.jobType}</p>
              <p><strong>Work Mode:</strong> {job.workMode}</p>

              <button onClick={() => handleApply(job)}>
                Apply Now
              </button>

              {isAdminLoggedIn && (
                <div className="admin-job-actions">
                  <button onClick={() => handleEdit(job)}>Edit</button>
                  <button onClick={() => handleDelete(job.id)}>Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {candidatePage === 'browse' && (
        <div className="browse-back">
          <button onClick={() => {
            setSelectedJob(null)
            setCandidatePage('dashboard')
          }}>
            Back to Dashboard
          </button>
        </div>
      )}

      {selectedJob && (
        <section className="application-section">
          <h2>Apply for {selectedJob.title}</h2>

          <form onSubmit={handleApplicationSubmit}>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={applicationForm.fullName}
              onChange={handleApplicationChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={applicationForm.email}
              readOnly
              required
            />

            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={applicationForm.phone}
              onChange={handleApplicationChange}
              required
            />

            <label>Upload Resume (PDF, maximum 5 MB)</label>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => {
                setResumeFile(e.target.files[0] || null)
              }}
              required
            />

            <textarea
              name="coverLetter"
              placeholder="Write your cover letter..."
              value={applicationForm.coverLetter}
              onChange={handleApplicationChange}
              rows="5"
            />

            <button type="submit" disabled={uploading}>
              {uploading ? 'Submitting...' : 'Submit Application'}
            </button>

            <button
              type="button"
              onClick={() => setSelectedJob(null)}
              disabled={uploading}
            >
              Cancel
            </button>
          </form>
        </section>
      )}

      {isAdminLoggedIn && (
        <section className="admin-section">
          <h2>{editId ? 'Update Job' : 'Add New Job'}</h2>
          <p>Logged in as Admin: {adminEmail}</p>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="title"
              placeholder="Job Title"
              value={form.title}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="company"
              placeholder="Company Name"
              value={form.company}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="location"
              placeholder="Location"
              value={form.location}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="salary"
              placeholder="Salary"
              value={form.salary}
              onChange={handleChange}
              required
            />

            <select
              name="jobType"
              value={form.jobType}
              onChange={handleChange}
              required
            >
              <option value="">Select Job Type</option>
              <option value="Full Time">Full Time</option>
              <option value="Part Time">Part Time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>

            <select
              name="workMode"
              value={form.workMode}
              onChange={handleChange}
              required
            >
              <option value="">Select Work Mode</option>
              <option value="On-site">On-site</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
            </select>

            <button type="submit">
              {editId ? 'Update Job' : 'Add Job'}
            </button>

            {editId && (
              <button
                type="button"
                onClick={() => {
                  setForm(emptyForm)
                  setEditId(null)
                }}
              >
                Cancel Edit
              </button>
            )}
          </form>

          <button onClick={handleAdminLogout}>
            Admin Logout
          </button>
        </section>
      )}

      <footer className="footer">
        <h3>JobConnect</h3>
        <p>Connecting talent with opportunities.</p>
        <p>© 2026 JobConnect. All rights reserved.</p>
      </footer>

    </div>
  )
}

export default App

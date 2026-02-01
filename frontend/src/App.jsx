import { useState, useEffect } from 'react'
import './App.css'

const API_BASE_URL = 'http://localhost:5201/api'

function App() {
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    weight: '',
    lastWeight: '',
    reps: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [editingExercise, setEditingExercise] = useState(null)
  const [editFormData, setEditFormData] = useState({
    newWeight: '',
    reps: ''
  })
  const [updating, setUpdating] = useState(false)

  // Fetch exercises
  const fetchExercises = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/exercises`)
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`)
      }
      const data = await response.json()
      // Ensure all exercises have the lastPercentageIncrease field
      const exercisesWithDefaults = data.map(ex => ({
        ...ex,
        lastPercentageIncrease: ex.lastPercentageIncrease ?? 0
      }))
      setExercises(exercisesWithDefaults)
    } catch (error) {
      console.error('Error fetching exercises:', error)
      setError(`Failed to load exercises: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExercises()
  }, [])

  // Create new exercise
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    
    try {
      const response = await fetch(`${API_BASE_URL}/exercises`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          weight: parseFloat(formData.weight),
          lastWeight: parseFloat(formData.lastWeight),
          reps: parseInt(formData.reps)
        })
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to create exercise: ${response.status} - ${errorText}`)
      }

      const newExercise = await response.json()
      await fetchExercises()
      setFormData({ name: '', weight: '', lastWeight: '', reps: '' })
      setShowForm(false)
      setError(null)
    } catch (error) {
      console.error('Error creating exercise:', error)
      setError(`Failed to create exercise: ${error.message}`)
    } finally {
      setSubmitting(false)
    }
  }


  // Handle exercise card click to edit
  const handleExerciseClick = (exercise) => {
    console.log('Exercise clicked for editing:', exercise)
    setEditingExercise(exercise)
    setEditFormData({
      newWeight: (exercise.weight || exercise.Weight || '').toString(),
      reps: (exercise.reps || exercise.Reps || '').toString()
    })
    setError(null)
  }

  // Close edit form
  const handleCloseEdit = () => {
    setEditingExercise(null)
    setEditFormData({ newWeight: '', reps: '' })
    setError(null)
  }

  // Update exercise
  const handleUpdateExercise = async (e) => {
    e.preventDefault()
    
    if (!editingExercise) {
      setError('No exercise selected for editing')
      return
    }

    setUpdating(true)
    setError(null)

    try {
      const updateData = {
        newWeight: parseFloat(editFormData.newWeight),
        reps: parseInt(editFormData.reps)
      }

      // Handle both id and Id property names (camelCase from backend)
      const exerciseId = editingExercise.id || editingExercise.Id
      
      if (!exerciseId) {
        console.error('Exercise ID not found. Exercise object:', editingExercise)
        throw new Error('Exercise ID not found. Please try refreshing the page.')
      }

      console.log('Updating exercise ID:', exerciseId, 'with data:', updateData)
      console.log('Full URL:', `${API_BASE_URL}/exercises/${exerciseId}`)

      const response = await fetch(`${API_BASE_URL}/exercises/${exerciseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
      })

      console.log('Response status:', response.status, response.statusText)

      if (!response.ok) {
        let errorText
        try {
          errorText = await response.text()
        } catch (e) {
          errorText = 'Unknown error'
        }
        console.error('Update failed:', response.status, errorText)
        throw new Error(`Failed to update exercise: ${response.status} - ${errorText}`)
      }

      const updatedExercise = await response.json()
      console.log('Successfully updated exercise:', updatedExercise)
      
      // Small delay to ensure database is updated
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // Refresh the exercises list to get the latest data
      await fetchExercises()
      
      // Close modal after successful update
      handleCloseEdit()
      setError(null)
    } catch (error) {
      console.error('Error updating exercise:', error)
      setError(`Failed to update exercise: ${error.message}`)
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>Gym Tracker</h1>
          <p className="subtitle">Track Your Progress</p>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          {error && (
            <div className="error-banner">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="close-error">×</button>
            </div>
          )}

          {/* Add Exercise Section */}
          <section className="card form-card">
            <div className="card-header">
              <h2>Add Exercise</h2>
              <button
                onClick={() => {
                  setShowForm(!showForm)
                  setError(null)
                }}
                className="btn btn-ghost"
              >
                {showForm ? 'Cancel' : '+ New Exercise'}
              </button>
            </div>

            {showForm && (
              <form onSubmit={handleSubmit} className="exercise-form">
                <div className="input-group">
                  <label>Exercise Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Bench Press"
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="input-row">
                  <div className="input-group">
                    <label>Current Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      placeholder="80"
                      required
                      disabled={submitting}
                    />
                  </div>
                  <div className="input-group">
                    <label>Previous Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.lastWeight}
                      onChange={(e) => setFormData({ ...formData, lastWeight: e.target.value })}
                      placeholder="75"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>
                <div className="input-group">
                  <label>Reps</label>
                  <input
                    type="number"
                    value={formData.reps}
                    onChange={(e) => setFormData({ ...formData, reps: e.target.value })}
                    placeholder="10"
                    required
                    min="1"
                    disabled={submitting}
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary btn-full"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : 'Save Exercise'}
                </button>
              </form>
            )}
          </section>

          {/* Exercises List Section */}
          <section className="card exercises-card">
            <div className="card-header">
              <h2>Your Exercises</h2>
              <button onClick={fetchExercises} className="btn btn-ghost" disabled={loading}>
                {loading ? 'Loading...' : 'Refresh'}
              </button>
            </div>
            
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading exercises...</p>
              </div>
            ) : exercises.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">💪</div>
                <p>No exercises yet</p>
                <p className="empty-subtitle">Add your first exercise to get started!</p>
              </div>
            ) : (
              <div className="exercises-grid">
                {exercises.map((exercise) => (
                  <div 
                    key={exercise.id} 
                    className="exercise-card"
                    onClick={() => handleExerciseClick(exercise)}
                  >
                    <div className="exercise-card-header">
                      <h3>{exercise.name}</h3>
                      <span className="exercise-date">
                        {new Date(exercise.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="exercise-stats">
                      <div className="stat-item">
                        <span className="stat-label">Weight</span>
                        <span className="stat-value">{exercise.weight} kg</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Previous</span>
                        <span className="stat-value">{exercise.lastWeight} kg</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Reps</span>
                        <span className="stat-value">{exercise.reps}</span>
                      </div>
                    </div>
                    <div className="exercise-progress">
                      <div className="progress-badge highlight">
                        <span>Last Increase</span>
                        <span className={(exercise.lastPercentageIncrease || 0) >= 0 ? 'positive' : 'negative'}>
                          {(exercise.lastPercentageIncrease || 0) >= 0 ? '+' : ''}{(exercise.lastPercentageIncrease || 0).toFixed(1)}%
                        </span>
                      </div>
                      <div className="progress-badge">
                        <span>Weekly</span>
                        <span>{(exercise.weeklyProgress || 0).toFixed(1)}%</span>
                      </div>
                      <div className="progress-badge">
                        <span>Monthly</span>
                        <span>{(exercise.monthlyProgress || 0).toFixed(1)}%</span>
                      </div>
                      <div className="progress-badge">
                        <span>Yearly</span>
                        <span>{(exercise.yearlyProgress || 0).toFixed(1)}%</span>
                      </div>
                    </div>
                    <div className="exercise-edit-hint">Click to edit</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Edit Modal */}
      {editingExercise && (
        <div className="modal-overlay" onClick={handleCloseEdit}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit {editingExercise.name}</h2>
              <button onClick={handleCloseEdit} className="modal-close">×</button>
            </div>
            <form onSubmit={handleUpdateExercise} className="edit-form">
              <div className="edit-info">
                <div className="info-item">
                  <span className="info-label">Current Weight:</span>
                  <span className="info-value">{editingExercise.weight} kg</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Previous Weight:</span>
                  <span className="info-value">{editingExercise.lastWeight} kg</span>
                </div>
                <div className="info-note">
                  ⚠️ When you update, current weight ({editingExercise.weight} kg) will become the previous weight
                </div>
              </div>
              <div className="input-group">
                <label>New Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={editFormData.newWeight}
                  onChange={(e) => setEditFormData({ ...editFormData, newWeight: e.target.value })}
                  placeholder={editingExercise.weight.toString()}
                  required
                  disabled={updating}
                />
              </div>
              <div className="input-group">
                <label>Reps</label>
                <input
                  type="number"
                  value={editFormData.reps}
                  onChange={(e) => setEditFormData({ ...editFormData, reps: e.target.value })}
                  placeholder={editingExercise.reps.toString()}
                  required
                  min="1"
                  disabled={updating}
                />
      </div>
              <div className="modal-actions">
                <button 
                  type="button" 
                  onClick={handleCloseEdit} 
                  className="btn btn-ghost"
                  disabled={updating}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={updating}
                >
                  {updating ? 'Updating...' : 'Update & Calculate Progress'}
        </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
  )
}

export default App

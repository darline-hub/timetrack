import { useEffect, useMemo, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import './App.css'

const TODAY = new Date().toISOString().slice(0, 10)

// Les tracés SVG sont centralisés pour réutiliser les mêmes icônes dans toute l'interface.
const iconPaths = {
  clock: 'M12 8v4l2.5 2.5M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  dashboard: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z',
  users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm12 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  history: 'M3 12a9 9 0 1 0 2.64-6.36L3 8m0-5v5h5m4-1v5l3 2',
  search: 'm21 21-4.34-4.34M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z',
  plus: 'M12 5v14m-7-7h14',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3',
  chevron: 'm7 10 5 5 5-5',
  arrowUp: 'M7 14 12 9l5 5',
  arrowDown: 'm7 10 5 5 5-5',
  check: 'm5 12 4 4L19 6',
  close: 'm18 6-12 12M6 6l12 12',
  calendar: 'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z',
  fingerprint: 'M12 11a2 2 0 0 0-2 2c0 3-1 5-2 7m4-13a4 4 0 0 0-4 4c0 2.5-.5 4.5-1.5 6.5M12 7a6 6 0 0 0-6 6c0 1-.1 2-.4 3M12 3a10 10 0 0 0-10 10m10-6a6 6 0 0 1 6 6c0 3-.5 5-1.5 7m-4.5-9a2 2 0 0 1 2 2c0 2-.2 3.5-.7 5M12 3a10 10 0 0 1 10 10c0 2.5-.3 4.5-1 6.5',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4',
  filter: 'M4 5h16M7 12h10m-7 7h4',
  print: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2m-12-4h12v8H6z',
}

function Icon({ name, size = 18, strokeWidth = 1.8 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}

// Données locales temporaires : elles seront remplacées par les réponses de l'API.
const seedEmployees = [
  { id: 'EMP-001', firstName: 'Camille', lastName: 'Laurent', department: 'Marketing', role: 'Responsable marketing', biometricEnrolled: true },
  { id: 'EMP-002', firstName: 'Thomas', lastName: 'Bernard', department: 'Ingénierie', role: 'Développeur senior', biometricEnrolled: true },
  { id: 'EMP-003', firstName: 'Inès', lastName: 'Moreau', department: 'Ressources humaines', role: 'Chargée RH', biometricEnrolled: true },
  { id: 'EMP-004', firstName: 'Lucas', lastName: 'Petit', department: 'Finance', role: 'Comptable', biometricEnrolled: true },
  { id: 'EMP-005', firstName: 'Sarah', lastName: 'Dubois', department: 'Opérations', role: 'Coordinatrice', biometricEnrolled: true },
  { id: 'EMP-006', firstName: 'Hugo', lastName: 'Martin', department: 'Design', role: 'Designer produit', biometricEnrolled: true },
  { id: 'EMP-007', firstName: 'Emma', lastName: 'Robert', department: 'Marketing', role: 'Community manager', biometricEnrolled: true },
  { id: 'EMP-008', firstName: 'Nathan', lastName: 'Richard', department: 'Ingénierie', role: 'Administrateur système', biometricEnrolled: true },
  { id: 'EMP-009', firstName: 'Chloé', lastName: 'Simon', department: 'Ressources humaines', role: 'Responsable RH', biometricEnrolled: true },
  { id: 'EMP-010', firstName: 'Gabriel', lastName: 'Michel', department: 'Finance', role: 'Analyste financier', biometricEnrolled: true },
  { id: 'EMP-011', firstName: 'Léa', lastName: 'Garcia', department: 'Opérations', role: 'Assistante logistique', biometricEnrolled: true },
  { id: 'EMP-012', firstName: 'Adam', lastName: 'Fournier', department: 'Ingénierie', role: 'Développeur', biometricEnrolled: true },
]

const todayAttendance = [
  { employeeId: 'EMP-001', date: TODAY, time: '08:42', status: 'ontime' },
  { employeeId: 'EMP-002', date: TODAY, time: '08:55', status: 'ontime' },
  { employeeId: 'EMP-003', date: TODAY, time: '09:17', status: 'late' },
  { employeeId: 'EMP-004', date: TODAY, time: '08:31', status: 'ontime' },
  { employeeId: 'EMP-005', date: TODAY, time: '', status: 'absent' },
  { employeeId: 'EMP-006', date: TODAY, time: '08:48', status: 'ontime' },
  { employeeId: 'EMP-007', date: TODAY, time: '', status: 'absent' },
  { employeeId: 'EMP-008', date: TODAY, time: '08:59', status: 'ontime' },
  { employeeId: 'EMP-009', date: TODAY, time: '09:12', status: 'late' },
  { employeeId: 'EMP-010', date: TODAY, time: '08:45', status: 'ontime' },
  { employeeId: 'EMP-011', date: TODAY, time: '', status: 'absent' },
  { employeeId: 'EMP-012', date: TODAY, time: '08:52', status: 'ontime' },
]

const previousAttendance = [
  { employeeId: 'EMP-001', date: previousDate(), time: '08:39', status: 'ontime' },
  { employeeId: 'EMP-002', date: previousDate(), time: '09:14', status: 'late' },
  { employeeId: 'EMP-003', date: previousDate(), time: '08:57', status: 'ontime' },
  { employeeId: 'EMP-004', date: previousDate(), time: '08:46', status: 'ontime' },
  { employeeId: 'EMP-005', date: previousDate(), time: '08:50', status: 'ontime' },
  { employeeId: 'EMP-006', date: previousDate(), time: '', status: 'absent' },
]

function previousDate() {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return date.toISOString().slice(0, 10)
}

const statusLabels = {
  ontime: 'À l’heure',
  late: 'En retard',
  absent: 'Absent',
  leave: 'En congé',
}

const departments = ['Marketing', 'Ingénierie', 'Ressources humaines', 'Finance', 'Opérations', 'Design']
const leaveTypes = ['Congé maladie', 'Absence exceptionnelle']

// Compte les jours du lundi au vendredi, dates de début et de fin incluses.
function calculateWorkingDays(startDate, endDate) {
  const date = new Date(`${startDate}T12:00:00`)
  const lastDate = new Date(`${endDate}T12:00:00`)
  let workingDays = 0

  while (date <= lastDate) {
    if (date.getDay() !== 0 && date.getDay() !== 6) workingDays += 1
    date.setDate(date.getDate() + 1)
  }

  return workingDays
}

function getLeaveRecord(entry, leaveRecords) {
  return leaveRecords.find((record) => (
    record.employeeId === entry.employeeId &&
    record.startDate <= entry.date &&
    record.endDate >= entry.date
  ))
}

// Un congé saisi par l'administrateur prévaut sur le statut d'absence du pointage.
function getAttendanceStatus(entry, leaveRecords) {
  return getLeaveRecord(entry, leaveRecords) ? 'leave' : entry.status
}

function enrichAttendanceEntry(entry, leaveRecords) {
  const leaveRecord = getLeaveRecord(entry, leaveRecords)
  return {
    ...entry,
    status: getAttendanceStatus(entry, leaveRecords),
    leaveRecord,
  }
}

// Ajoute les jours ouvrés de congé à l'historique et met à jour les pointages existants.
function synchronizeAttendanceWithLeaves(attendance, leaveRecords) {
  const entries = new Map(attendance.map((entry) => [`${entry.employeeId}:${entry.date}`, entry]))

  leaveRecords.forEach((record) => {
    const date = new Date(`${record.startDate}T12:00:00`)
    const lastDate = new Date(`${record.endDate}T12:00:00`)

    while (date <= lastDate) {
      if (date.getDay() !== 0 && date.getDay() !== 6) {
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
        const key = `${record.employeeId}:${dateKey}`
        const existingEntry = entries.get(key)
        entries.set(key, existingEntry ? { ...existingEntry, status: 'leave' } : {
          employeeId: record.employeeId,
          date: dateKey,
          time: '',
          status: 'leave',
        })
      }
      date.setDate(date.getDate() + 1)
    }
  })

  return Array.from(entries.values())
}

// Conserve les congés saisis sur cet appareil en attendant le branchement à l'API.
function loadLeaveRecords() {
  const savedRecords = window.localStorage.getItem('timetrack.leaveRecords')
  return savedRecords ? JSON.parse(savedRecords) : []
}

// Petits utilitaires de présentation partagés par les différents écrans.
function initials(employee) {
  return `${employee.firstName[0]}${employee.lastName[0]}`.toUpperCase()
}

function formatDate(date) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function formatShortDate(date) {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(`${date}T12:00:00`))
}

function StatusBadge({ status }) {
  return <span className={`status-badge status-${status}`}>{statusLabels[status]}</span>
}

function Avatar({ employee, small = false }) {
  const colors = ['avatar-blue', 'avatar-purple', 'avatar-green', 'avatar-orange', 'avatar-pink']
  const colorIndex = employee.id.charCodeAt(employee.id.length - 1) % colors.length
  return <span className={`avatar ${colors[colorIndex]}${small ? ' avatar-small' : ''}`}>{initials(employee)}</span>
}

function StatCard({ title, value, note, icon, tone, trend }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-icon-${tone}`}><Icon name={icon} size={19} /></div>
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note"><span className={trend === 'up' ? 'trend-up' : 'trend-neutral'}>{note}</span></div>
    </article>
  )
}

// Le tableau de bord calcule ses indicateurs à partir des pointages et congés saisis.
function Dashboard({ employees, attendance, leaveRecords }) {
  const todayRows = attendance
    .filter((entry) => entry.date === TODAY)
    .map((entry) => enrichAttendanceEntry(entry, leaveRecords))
  const present = todayRows.filter((entry) => entry.status === 'ontime' || entry.status === 'late').length
  const late = todayRows.filter((entry) => entry.status === 'late').length
  const absent = todayRows.filter((entry) => entry.status === 'absent').length
  const leave = todayRows.filter((entry) => entry.status === 'leave').length
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]))
  const recent = todayRows
    .filter((entry) => entry.time)
    .sort((a, b) => b.time.localeCompare(a.time))
    .slice(0, 5)
  const rate = employees.length ? Math.round((present / employees.length) * 100) : 0
  const departmentStats = departments
    .map((department, index) => {
      const members = employees.filter((employee) => employee.department === department)
      const memberIds = new Set(members.map((employee) => employee.id))
      const arrived = todayRows.filter((entry) => memberIds.has(entry.employeeId) && (entry.status === 'ontime' || entry.status === 'late')).length
      return { label: department, value: arrived, total: members.length, color: ['bar-purple', 'bar-blue', 'bar-orange', 'bar-green', 'bar-pink', 'bar-teal'][index] }
    })
    .filter((department) => department.total > 0)

  return (
    <div className="dashboard-grid">
      <section className="stats-grid" aria-label="Indicateurs du jour">
        <StatCard title="Employés présents" value={present} note={`${rate}% de l’effectif`} icon="users" tone="blue" trend="up" />
        <StatCard title="Retards aujourd’hui" value={late} note="À surveiller" icon="clock" tone="amber" />
        <StatCard title="Absents" value={absent} note="Non justifiés" icon="history" tone="red" />
        <StatCard title="En congé" value={leave} note="Congés planifiés" icon="calendar" tone="green" />
      </section>

      <section className="dashboard-panels">
        <article className="panel attendance-chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Présence cette semaine</h2>
              <p>Évolution du taux de présence</p>
            </div>
            <button type="button" className="select-button">Cette semaine <Icon name="chevron" size={15} /></button>
          </div>
          <div className="chart-legend">
            <span><i className="legend-dot legend-blue" />À l’heure</span>
            <span><i className="legend-dot legend-orange" />En retard</span>
          </div>
          <div className="line-chart">
            <div className="chart-y-labels"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div>
            <svg viewBox="0 0 640 205" role="img" aria-label="Courbe de présence sur les sept derniers jours">
              <defs>
                <linearGradient id="presence-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#2b78f6" stopOpacity=".16" />
                  <stop offset="100%" stopColor="#2b78f6" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[20, 62, 104, 146, 188].map((y) => <line key={y} x1="0" y1={y} x2="640" y2={y} className="chart-grid-line" />)}
              <path d="M12 58 C54 54 62 47 104 48 S156 61 197 51 S245 28 286 37 S336 49 375 35 S425 40 463 31 S526 45 558 29 S611 32 628 20 L628 188 L12 188Z" fill="url(#presence-fill)" />
              <path d="M12 58 C54 54 62 47 104 48 S156 61 197 51 S245 28 286 37 S336 49 375 35 S425 40 463 31 S526 45 558 29 S611 32 628 20" className="chart-line-blue" />
              <path d="M12 143 C54 145 62 139 104 142 S156 131 197 137 S245 130 286 135 S336 121 375 127 S425 119 463 124 S526 109 558 117 S611 109 628 113" className="chart-line-orange" />
              {[12, 104, 197, 286, 375, 463, 558, 628].map((x, index) => {
                const y = [58, 48, 51, 37, 35, 31, 29, 20][index]
                return <circle key={x} cx={x} cy={y} r="3.5" className="chart-point" />
              })}
            </svg>
            <div className="chart-x-labels"><span>Lun.</span><span>Mar.</span><span>Mer.</span><span>Jeu.</span><span>Ven.</span><span>Sam.</span><span>Dim.</span></div>
          </div>
        </article>

        <article className="panel department-panel">
          <div className="panel-heading">
            <div><h2>Présence par département</h2><p>Effectif présent aujourd’hui</p></div>
            <button type="button" className="icon-button" aria-label="Options"><span className="more-dots">•••</span></button>
          </div>
          <div className="department-total"><strong>{present}</strong><span> sur {employees.length} employés</span></div>
          <div className="department-bars">
            {departmentStats.map((item) => (
              <div className="department-row" key={item.label}>
                <div className="department-label"><span>{item.label}</span><b>{item.value}/{item.total}</b></div>
                <div className="progress-track"><span className={item.color} style={{ width: `${(item.value / item.total) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div><h2>Derniers pointages</h2><p>Activité en temps réel aujourd’hui</p></div>
          <span className="live-indicator"><i /> En direct</span>
        </div>
        <div className="recent-list">
          {recent.map((entry) => {
            const employee = employeeMap.get(entry.employeeId)
            if (!employee) return null
            return (
              <div className="recent-row" key={`${entry.employeeId}-${entry.date}`}>
                <Avatar employee={employee} small />
                <div className="recent-person"><strong>{employee.firstName} {employee.lastName}</strong><span>{employee.department}</span></div>
                <StatusBadge status={entry.status} />
                <time className="recent-time">{entry.time}</time>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

// Le formulaire gère les informations employé et simule les trois captures biométriques.
function EmployeeModal({ employee, onClose, onSave }) {
  const [form, setForm] = useState({
    firstName: employee?.firstName ?? '',
    lastName: employee?.lastName ?? '',
    department: employee?.department ?? departments[0],
    role: employee?.role ?? '',
  })
  const [captures, setCaptures] = useState(employee?.biometricEnrolled ? 3 : 0)

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    // L'enregistrement est bloqué tant que les trois captures simulées ne sont pas faites.
    if (captures < 3) return
    onSave({ ...form, biometricEnrolled: true })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="employee-modal" role="dialog" aria-modal="true" aria-labelledby="employee-modal-title">
        <header className="modal-heading">
          <div><h2 id="employee-modal-title">{employee ? 'Modifier l’employé' : 'Ajouter un employé'}</h2><p>Renseignez les informations et procédez à l’enrôlement.</p></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Fermer"><Icon name="close" /></button>
        </header>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>Prénom<input name="firstName" value={form.firstName} onChange={updateField} placeholder="Ex. Camille" required /></label>
            <label>Nom<input name="lastName" value={form.lastName} onChange={updateField} placeholder="Ex. Laurent" required /></label>
            <label>Département<select name="department" value={form.department} onChange={updateField}>{departments.map((department) => <option key={department}>{department}</option>)}</select></label>
            <label>Poste<input name="role" value={form.role} onChange={updateField} placeholder="Ex. Chargé de projet" required /></label>
          </div>

          <div className="biometric-card">
            <div className="biometric-heading">
              <div className="biometric-symbol"><Icon name="fingerprint" size={22} /></div>
              <div><strong>Enrôlement biométrique</strong><span>Simulation — aucune donnée biométrique réelle n’est enregistrée.</span></div>
            </div>
            <div className="capture-steps">
              {[1, 2, 3].map((step) => (
                <div className={`capture-step${captures >= step ? ' capture-complete' : ''}`} key={step}>
                  <span>{captures >= step ? <Icon name="check" size={15} /> : step}</span>
                  <small>Capture {step}</small>
                </div>
              ))}
            </div>
            <div className="capture-actions">
              <span className={captures === 3 ? 'capture-success' : ''}>{captures === 3 ? 'Empreinte enregistrée' : `${captures} capture${captures > 1 ? 's' : ''} sur 3`}</span>
              {captures < 3 ? (
                <button type="button" className="button button-outline button-small" onClick={() => setCaptures((current) => current + 1)}>
                  <Icon name="fingerprint" size={15} /> Capturer {captures + 1}/3
                </button>
              ) : (
                <button type="button" className="text-button" onClick={() => setCaptures(0)}>Recommencer</button>
              )}
            </div>
          </div>
          <footer className="modal-actions">
            <button type="button" className="button button-outline" onClick={onClose}>Annuler</button>
            <button type="submit" className="button button-primary" disabled={captures < 3}>{employee ? 'Enregistrer' : 'Ajouter l’employé'}</button>
          </footer>
        </form>
      </section>
    </div>
  )
}

function EmployeesPage({ employees, setEmployees, setAttendance }) {
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [editingEmployee, setEditingEmployee] = useState(undefined)
  const [modalOpen, setModalOpen] = useState(false)

  function saveEmployee(values) {
    // Une modification met aussi à jour le nom et le département dans l'historique.
    if (editingEmployee) {
      setEmployees((current) => current.map((employee) => employee.id === editingEmployee.id ? { ...employee, ...values } : employee))
      setAttendance((current) => current.map((entry) => entry.employeeId === editingEmployee.id ? { ...entry, ...values } : entry))
    } else {
      const newEmployee = { id: `EMP-${String(Date.now()).slice(-6)}`, ...values }
      setEmployees((current) => [...current, newEmployee])
      setAttendance((current) => [...current, { employeeId: newEmployee.id, date: TODAY, time: '', status: 'absent' }])
    }
    setModalOpen(false)
    setEditingEmployee(undefined)
  }

  // TanStack Table fournit le tri, la recherche, le filtrage et la pagination de l'annuaire.
  const columns = useMemo(() => [
    {
      accessorKey: 'firstName',
      header: 'Employé',
      cell: ({ row }) => (
        <div className="employee-cell">
          <Avatar employee={row.original} />
          <div><strong>{row.original.firstName} {row.original.lastName}</strong><span>{row.original.id}</span></div>
        </div>
      ),
    },
    { accessorKey: 'department', header: 'Département' },
    { accessorKey: 'role', header: 'Poste' },
    {
      accessorKey: 'biometricEnrolled',
      header: 'Biométrie',
      cell: () => <span className="biometric-status"><i><Icon name="check" size={11} /></i> Enrôlé</span>,
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: ({ row }) => <button type="button" className="table-action" onClick={() => { setEditingEmployee(row.original); setModalOpen(true) }}>Modifier</button>,
    },
  ], [])

  const table = useReactTable({
    data: employees,
    columns,
    state: { globalFilter: search, columnFilters: departmentFilter ? [{ id: 'department', value: departmentFilter }] : [] },
    onGlobalFilterChange: setSearch,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  })

  return (
    <div className="content-stack">
      <section className="employee-summary">
        <div className="summary-icon"><Icon name="users" size={21} /></div>
        <div><strong>{employees.length} employés</strong><span>Gérez le personnel et les enrôlements biométriques</span></div>
        <span className="summary-enrolled"><i /> {employees.filter((employee) => employee.biometricEnrolled).length} enrôlés</span>
      </section>
      <section className="panel table-panel">
        <div className="table-toolbar">
          <div><h2>Annuaire des employés</h2><p>Consultez et gérez les membres de votre équipe.</p></div>
          <button type="button" className="button button-primary" onClick={() => { setEditingEmployee(undefined); setModalOpen(true) }}><Icon name="plus" size={17} /> Ajouter un employé</button>
        </div>
        <div className="table-filters">
          <label className="search-field"><Icon name="search" size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un employé..." /></label>
          <label className="filter-field"><Icon name="filter" size={17} /><select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}><option value="">Tous les départements</option>{departments.map((department) => <option key={department}>{department}</option>)}</select><Icon name="chevron" size={14} /></label>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr>{table.getHeaderGroups().map((headerGroup) => headerGroup.headers.map((header) => (
              <th key={header.id}>
                {header.isPlaceholder ? null : (
                  <button type="button" className={`table-header-button${header.column.getCanSort() ? '' : ' no-sort'}`} onClick={header.column.getToggleSortingHandler()}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {{ asc: <Icon name="arrowUp" size={13} />, desc: <Icon name="arrowDown" size={13} /> }[header.column.getIsSorted()] ?? null}
                  </button>
                )}
              </th>
            )))}</tr></thead>
            <tbody>
              {table.getRowModel().rows.length ? table.getRowModel().rows.map((row) => (
                <tr key={row.id}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>
              )) : <tr><td className="empty-table" colSpan={columns.length}>Aucun employé ne correspond à votre recherche.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span>{table.getFilteredRowModel().rows.length} employé{table.getFilteredRowModel().rows.length > 1 ? 's' : ''} au total</span>
          <div className="pagination">
            <span>Page {table.getState().pagination.pageIndex + 1} sur {Math.max(table.getPageCount(), 1)}</span>
            <button type="button" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Page précédente">‹</button>
            <button type="button" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Page suivante">›</button>
          </div>
        </div>
      </section>
      {modalOpen && <EmployeeModal employee={editingEmployee} onClose={() => { setModalOpen(false); setEditingEmployee(undefined) }} onSave={saveEmployee} />}
    </div>
  )
}

// Télécharge un CSV avec séparateur français et BOM pour préserver les accents dans les tableurs.
function downloadCsv(filename, values) {
  const csv = `\uFEFF${values.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(';')).join('\r\n')}`
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function exportCsv(rows, employees) {
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]))
  const values = [
    ['Date', 'Employé', 'Département', 'Heure d’arrivée', 'Statut', 'Motif de congé', 'Période de congé'],
    ...rows.map((entry) => {
      const employee = employeeMap.get(entry.employeeId)
      const leaveRecord = entry.leaveRecord
      return [
        entry.date,
        employee ? `${employee.firstName} ${employee.lastName}` : '',
        employee?.department ?? '',
        entry.time || '—',
        statusLabels[entry.status],
        leaveRecord ? `${leaveRecord.type} — ${leaveRecord.reason}` : '',
        leaveRecord ? `${leaveRecord.startDate} au ${leaveRecord.endDate}` : '',
      ]
    }),
  ]
  downloadCsv(`pointages-${TODAY}.csv`, values)
}

function exportLeaveCsv(records, employees) {
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]))
  const values = [
    ['Employé', 'Matricule', 'Département', 'Type de congé', 'Motif saisi', 'Date de début', 'Date de fin', 'Durée (jours ouvrés)'],
    ...records.map((record) => {
      const employee = employeeMap.get(record.employeeId)
      return [
        employee ? `${employee.firstName} ${employee.lastName}` : '',
        record.employeeId,
        employee?.department ?? '',
        record.type,
        record.reason,
        record.startDate,
        record.endDate,
        record.durationDays,
      ]
    }),
  ]
  downloadCsv(`rapport-conges-${TODAY}.csv`, values)
}

// Affiche les pointages après application des filtres date, département et employé.
function AttendancePage({ employees, attendance, leaveRecords }) {
  const [dateFilter, setDateFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [employeeFilter, setEmployeeFilter] = useState('')
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]))
  const rows = attendance
    .map((entry) => enrichAttendanceEntry(entry, leaveRecords))
    .filter((entry) => !dateFilter || entry.date === dateFilter)
    .filter((entry) => !employeeFilter || entry.employeeId === employeeFilter)
    .filter((entry) => !departmentFilter || employeeMap.get(entry.employeeId)?.department === departmentFilter)
    .sort((a, b) => b.date.localeCompare(a.date) || (b.time || '').localeCompare(a.time || ''))

  return (
    <div className="content-stack">
      <section className="attendance-summary">
        <div className="attendance-summary-icon"><Icon name="history" size={20} /></div>
        <div><strong>Suivi des pointages</strong><span>Consultez et exportez les présences de l’ensemble du personnel.</span></div>
        <button type="button" className="button button-outline" onClick={() => exportCsv(rows, employees)}><Icon name="download" size={16} /> Exporter le rapport</button>
      </section>
      <section className="panel table-panel history-panel">
        <div className="history-title"><div><h2>Historique des pointages</h2><p>{rows.length} enregistrement{rows.length > 1 ? 's' : ''} affiché{rows.length > 1 ? 's' : ''}</p></div></div>
        <div className="history-filters">
          <label className="history-filter"><span>Date</span><div><Icon name="calendar" size={16} /><input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} /></div></label>
          <label className="history-filter"><span>Département</span><div><Icon name="filter" size={16} /><select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}><option value="">Tous les départements</option>{departments.map((department) => <option key={department}>{department}</option>)}</select></div></label>
          <label className="history-filter"><span>Employé</span><div><Icon name="users" size={16} /><select value={employeeFilter} onChange={(event) => setEmployeeFilter(event.target.value)}><option value="">Tous les employés</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.firstName} {employee.lastName}</option>)}</select></div></label>
          {(dateFilter || departmentFilter || employeeFilter) && <button type="button" className="text-button clear-filters" onClick={() => { setDateFilter(''); setDepartmentFilter(''); setEmployeeFilter('') }}>Effacer les filtres</button>}
        </div>
        <div className="table-scroll">
          <table className="data-table history-table">
            <thead><tr><th>Date</th><th>Employé</th><th>Département</th><th>Heure d’arrivée</th><th>Statut</th><th>Motif / contexte</th><th>Période de congé</th></tr></thead>
            <tbody>
              {rows.length ? rows.map((entry, index) => {
                const employee = employeeMap.get(entry.employeeId)
                if (!employee) return null
                return (
                  <tr key={`${entry.employeeId}-${entry.date}-${index}`}>
                    <td>{formatShortDate(entry.date)}</td>
                    <td><div className="employee-cell"><Avatar employee={employee} small /><strong>{employee.firstName} {employee.lastName}</strong></div></td>
                    <td>{employee.department}</td>
                    <td className={entry.time ? 'time-cell' : ''}>{entry.time || '—'}</td>
                    <td><StatusBadge status={entry.status} /></td>
                    <td>{entry.leaveRecord ? `Pointage non requis — ${entry.leaveRecord.type} : ${entry.leaveRecord.reason}` : '—'}</td>
                    <td>{entry.leaveRecord ? `${formatShortDate(entry.leaveRecord.startDate)} – ${formatShortDate(entry.leaveRecord.endDate)}` : '—'}</td>
                  </tr>
                )
              }) : <tr><td colSpan="7" className="empty-table">Aucun pointage pour les filtres sélectionnés.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="table-footer"><span>Affichage de {rows.length} pointage{rows.length > 1 ? 's' : ''}</span><span className="history-note"><i /> Données actualisées en direct</span></div>
      </section>
    </div>
  )
}

// Saisie administrative des congés, avec calendrier et rapport filtrable.
function LeavePage({ employees, setAttendance, leaveRecords, setLeaveRecords }) {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(TODAY)
  const [form, setForm] = useState({
    employeeId: '',
    type: leaveTypes[0],
    reason: '',
    startDate: '',
    endDate: '',
  })
  const [formError, setFormError] = useState('')
  const [employeeFilter, setEmployeeFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [periodStart, setPeriodStart] = useState('')
  const [periodEnd, setPeriodEnd] = useState('')
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]))
  const monthStart = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1)
  const monthEnd = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0)
  const calendarStart = new Date(monthStart)
  // Le calendrier commence le lundi et garde six semaines pour une grille de taille constante.
  calendarStart.setDate(calendarStart.getDate() - ((calendarStart.getDay() + 6) % 7))
  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(calendarStart)
    date.setDate(calendarStart.getDate() + index)
    return date
  })
  const monthRecords = leaveRecords.filter((record) => {
    const end = new Date(`${record.endDate}T12:00:00`)
    const start = new Date(`${record.startDate}T12:00:00`)
    return start <= monthEnd && end >= monthStart
  })
  const selectedRecords = leaveRecords.filter((record) => record.startDate <= selectedDate && record.endDate >= selectedDate)
  const filteredRecords = leaveRecords
    .filter((record) => !employeeFilter || record.employeeId === employeeFilter)
    .filter((record) => !departmentFilter || employeeMap.get(record.employeeId)?.department === departmentFilter)
    .filter((record) => !periodStart || record.endDate >= periodStart)
    .filter((record) => !periodEnd || record.startDate <= periodEnd)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
  const totalWorkingDays = filteredRecords.reduce((total, record) => total + record.durationDays, 0)
  const formDuration = form.startDate && form.endDate && form.endDate >= form.startDate
    ? calculateWorkingDays(form.startDate, form.endDate)
    : 0

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setFormError('')
  }

  function recordLeave(event) {
    event.preventDefault()
    if (form.endDate < form.startDate) {
      setFormError('La date de fin doit être égale ou postérieure à la date de début.')
      return
    }

    const durationDays = calculateWorkingDays(form.startDate, form.endDate)
    if (!durationDays) {
      setFormError('La période doit contenir au moins un jour ouvré.')
      return
    }

    const hasOverlap = leaveRecords.some((record) => (
      record.employeeId === form.employeeId &&
      form.startDate <= record.endDate &&
      form.endDate >= record.startDate
    ))
    if (hasOverlap) {
      setFormError('Un congé existe déjà pour cet employé sur cette période.')
      return
    }

    const record = {
      id: `LEAVE-${Date.now()}`,
      employeeId: form.employeeId,
      type: form.type,
      reason: form.reason.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      durationDays,
    }
    setLeaveRecords((current) => [record, ...current])
    setAttendance((current) => synchronizeAttendanceWithLeaves(current, [record]))
    setForm({ employeeId: '', type: leaveTypes[0], reason: '', startDate: '', endDate: '' })
    setFormError('')
  }

  function changeMonth(offset) {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))
  }

  return (
    <div className="leave-layout">
      <section className="panel leave-entry-panel no-print">
        <div className="leave-section-heading">
          <div><h2>Enregistrer un congé</h2><p>Saisissez les informations depuis la demande manuscrite.</p></div>
        </div>
        <form className="leave-entry-form" onSubmit={recordLeave}>
          <label>Employé
            <select name="employeeId" value={form.employeeId} onChange={updateForm} required>
              <option value="">Sélectionner un employé</option>
              {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.firstName} {employee.lastName} · {employee.id}</option>)}
            </select>
          </label>
          <label>Motif du congé
            <select name="type" value={form.type} onChange={updateForm}>
              {leaveTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label className="leave-reason-field">Motif / détails
            <textarea name="reason" value={form.reason} onChange={updateForm} placeholder="Précisez le motif indiqué sur la demande manuscrite" rows="2" required />
          </label>
          <div className="leave-date-fields">
            <label>Date de début<input type="date" name="startDate" value={form.startDate} onChange={updateForm} required /></label>
            <label>Date de fin<input type="date" name="endDate" value={form.endDate} onChange={updateForm} min={form.startDate || undefined} required /></label>
          </div>
          {formDuration > 0 && <div className="leave-duration-preview"><Icon name="calendar" size={15} /> Durée calculée : <strong>{formDuration} jour{formDuration > 1 ? 's' : ''} ouvré{formDuration > 1 ? 's' : ''}</strong></div>}
          {formError && <p className="leave-form-error" role="alert">{formError}</p>}
          <button type="submit" className="button button-primary"><Icon name="plus" size={16} /> Enregistrer le congé</button>
        </form>
      </section>

      <section className="panel leave-calendar-panel">
        <div className="leave-section-heading calendar-heading">
          <div><h2>Calendrier des congés</h2><p>Congés enregistrés par l’administration</p></div>
          <div className="calendar-controls">
            <button type="button" onClick={() => changeMonth(-1)} aria-label="Mois précédent">‹</button>
            <button type="button" onClick={() => changeMonth(1)} aria-label="Mois suivant">›</button>
          </div>
        </div>
        <div className="calendar-month-label">{new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(visibleMonth)}</div>
        <div className="leave-calendar" role="grid" aria-label="Calendrier des congés planifiés">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => <span className="calendar-weekday" key={day}>{day}</span>)}
          {calendarDays.map((date) => {
            const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
            const dayRecords = monthRecords.filter((record) => record.startDate <= dateKey && record.endDate >= dateKey)
            const inMonth = date.getMonth() === visibleMonth.getMonth()
            return (
              <button
                type="button"
                role="gridcell"
                aria-label={`${date.getDate()} ${new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(date)}${dayRecords.length ? `, ${dayRecords.length} congé${dayRecords.length > 1 ? 's' : ''}` : ''}`}
                className={`calendar-day${inMonth ? '' : ' calendar-day-muted'}${dateKey === TODAY ? ' calendar-today' : ''}${dateKey === selectedDate ? ' calendar-selected' : ''}${dayRecords.length ? ' calendar-has-leave' : ''}`}
                key={dateKey}
                onClick={() => { setSelectedDate(dateKey); setPeriodStart(dateKey); setPeriodEnd(dateKey) }}
              >
                <span>{date.getDate()}</span>
                {dayRecords.length > 0 && <i aria-hidden="true" />}
              </button>
            )
          })}
        </div>
        <div className="calendar-legend"><i /> Congé enregistré</div>
        <div className="planned-leaves">
          <div className="planned-leaves-heading"><strong>{formatShortDate(selectedDate)}</strong><span>{selectedRecords.length} congé{selectedRecords.length > 1 ? 's' : ''} enregistré{selectedRecords.length > 1 ? 's' : ''}</span></div>
          {selectedRecords.length ? selectedRecords.map((record) => {
            const employee = employeeMap.get(record.employeeId)
            if (!employee) return null
            return <div className="planned-leave-item" key={record.id}><Avatar employee={employee} small /><span><strong>{employee.firstName} {employee.lastName}</strong><small>{record.type} : {record.reason} · {record.durationDays} jour{record.durationDays > 1 ? 's' : ''} ouvré{record.durationDays > 1 ? 's' : ''}</small></span></div>
          }) : <p className="no-planned-leaves">Aucun congé enregistré à cette date.</p>}
        </div>
      </section>

      <section className="panel table-panel leave-records-panel">
        <div className="table-toolbar">
          <div><h2>Rapport des congés</h2><p>{filteredRecords.length} congé{filteredRecords.length > 1 ? 's' : ''} · {totalWorkingDays} jour{totalWorkingDays > 1 ? 's' : ''} ouvré{totalWorkingDays > 1 ? 's' : ''} au total</p></div>
          <div className="leave-report-actions no-print">
            <button type="button" className="button button-outline" onClick={() => exportLeaveCsv(filteredRecords, employees)} disabled={!filteredRecords.length}><Icon name="download" size={15} /> Exporter</button>
            <button type="button" className="button button-outline" onClick={() => window.print()} disabled={!filteredRecords.length}><Icon name="print" size={15} /> Imprimer</button>
          </div>
        </div>
        <div className="history-filters leave-report-filters no-print">
          <label className="history-filter"><span>Du</span><div><Icon name="calendar" size={16} /><input type="date" value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} /></div></label>
          <label className="history-filter"><span>Au</span><div><Icon name="calendar" size={16} /><input type="date" value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} /></div></label>
          <label className="history-filter"><span>Département</span><div><Icon name="filter" size={16} /><select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}><option value="">Tous les départements</option>{departments.map((department) => <option key={department}>{department}</option>)}</select></div></label>
          <label className="history-filter"><span>Employé</span><div><Icon name="users" size={16} /><select value={employeeFilter} onChange={(event) => setEmployeeFilter(event.target.value)}><option value="">Tous les employés</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.firstName} {employee.lastName}</option>)}</select></div></label>
          {(periodStart || periodEnd || departmentFilter || employeeFilter) && <button type="button" className="text-button clear-filters" onClick={() => { setPeriodStart(''); setPeriodEnd(''); setDepartmentFilter(''); setEmployeeFilter('') }}>Effacer les filtres</button>}
        </div>
        <div className="table-scroll">
          <table className="data-table leave-records-table">
            <thead><tr><th>Employé</th><th>Département</th><th>Type de congé</th><th>Motif saisi</th><th>Période</th><th>Durée ouvrée</th></tr></thead>
            <tbody>
              {filteredRecords.length ? filteredRecords.map((record) => {
                const employee = employeeMap.get(record.employeeId)
                if (!employee) return null
                return <tr key={record.id}><td><div className="employee-cell"><Avatar employee={employee} small /><strong>{employee.firstName} {employee.lastName}</strong></div></td><td>{employee.department}</td><td>{record.type}</td><td>{record.reason}</td><td>{formatShortDate(record.startDate)} – {formatShortDate(record.endDate)}</td><td>{record.durationDays} jour{record.durationDays > 1 ? 's' : ''}</td></tr>
              }) : <tr><td colSpan="6" className="empty-table">Aucun congé enregistré pour ces filtres.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

const navigation = [
  { id: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
  { id: 'employees', label: 'Employés', icon: 'users' },
  { id: 'attendance', label: 'Pointages', icon: 'history' },
  { id: 'leave', label: 'Congés', icon: 'calendar' },
]

// Composant racine : conserve l'état partagé entre les écrans et affiche la vue sélectionnée.
function App() {
  const [page, setPage] = useState('dashboard')
  const [employees, setEmployees] = useState(seedEmployees)
  const [leaveRecords, setLeaveRecords] = useState(loadLeaveRecords)
  const [attendance, setAttendance] = useState(() => synchronizeAttendanceWithLeaves([...todayAttendance, ...previousAttendance], leaveRecords))
  const [now, setNow] = useState(() => new Date())

  // Met à jour l'heure affichée sans recréer le minuteur à chaque rendu.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    window.localStorage.setItem('timetrack.leaveRecords', JSON.stringify(leaveRecords))
  }, [leaveRecords])

  const pageTitles = {
    dashboard: ['Vue d’ensemble', 'Voici le résumé de votre entreprise aujourd’hui.'],
    employees: ['Gestion des employés', 'Gérez votre équipe et les enrôlements biométriques.'],
    attendance: ['Historique des pointages', 'Suivez les arrivées et les présences de votre équipe.'],
    leave: ['Gestion des congés', 'Enregistrez les congés à partir des demandes manuscrites et consultez les rapports.'],
  }
  const todayRows = attendance
    .filter((entry) => entry.date === TODAY)
    .map((entry) => enrichAttendanceEntry(entry, leaveRecords))

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage('dashboard') }}>
          <span className="brand-mark"><Icon name="clock" size={21} strokeWidth={2.2} /></span>
          <span>timetrack</span>
        </a>
        <div className="workspace-switcher">
          <span className="workspace-logo">N</span>
          <span className="workspace-name"><strong></strong><small>Administration</small></span>
          <Icon name="chevron" size={15} />
        </div>
        <div className="nav-label">MENU PRINCIPAL</div>
        <nav className="main-nav" aria-label="Navigation principale">
          {navigation.map((item) => (
            <button type="button" className={`nav-link${page === item.id ? ' nav-link-active' : ''}`} key={item.id} onClick={() => setPage(item.id)}>
              <Icon name={item.icon} size={18} /><span>{item.label}</span>{item.id === 'attendance' && <i className="nav-count">12</i>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card"><span className="support-glyph">?</span><strong>Besoin d’aide ?</strong><p>Notre équipe est là pour vous accompagner.</p><button type="button" onClick={() => window.alert('Contactez votre administrateur système.')}>Contacter le support <span>↗</span></button></div>
          <div className="admin-profile">
            <span className="admin-avatar">AM</span>
            <span><strong>Alexandre Morel</strong><small>Administrateur</small></span>
            <button type="button" className="icon-button" aria-label="Options du profil"><span className="more-dots">•••</span></button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{navigation.find((item) => item.id === page)?.label}</strong></div>
          <div className="topbar-actions"><span className="topbar-date"><Icon name="calendar" size={16} />{formatDate(now)}</span><button type="button" className="notification-button" aria-label="Notifications"><Icon name="bell" size={19} /><i /></button></div>
        </header>
        <div className={`page-content${page === 'leave' ? ' page-content-leave' : ''}`}>
          <div className="page-heading">
            <div><span className="eyebrow">{page === 'dashboard' ? 'MERCREDI · SEMAINE 49' : 'ESPACE ADMINISTRATEUR'}</span><h1>{pageTitles[page][0]}</h1><p>{pageTitles[page][1]}</p></div>
            {page === 'dashboard' && (
              <div className="dashboard-heading-actions">
                <span className="dashboard-live"><i /> Données en direct <span className="live-separator">·</span> {now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                <details className="dashboard-report-menu no-print">
                  <summary className="button button-outline">Générer un rapport <Icon name="chevron" size={15} /></summary>
                  <div className="report-menu-options">
                    <button type="button" onClick={(event) => { event.currentTarget.closest('details').open = false; exportCsv(todayRows, employees) }}><Icon name="download" size={15} /> Exporter</button>
                    <button type="button" onClick={(event) => { event.currentTarget.closest('details').open = false; window.print() }}><Icon name="print" size={15} /> Imprimer</button>
                  </div>
                </details>
              </div>
            )}
          </div>
          {page === 'dashboard' && <Dashboard employees={employees} attendance={attendance} leaveRecords={leaveRecords} />}
          {page === 'employees' && <EmployeesPage employees={employees} setEmployees={setEmployees} setAttendance={setAttendance} />}
          {page === 'attendance' && <AttendancePage employees={employees} attendance={attendance} leaveRecords={leaveRecords} />}
          {page === 'leave' && <LeavePage employees={employees} setAttendance={setAttendance} leaveRecords={leaveRecords} setLeaveRecords={setLeaveRecords} />}
          <footer className="app-footer"><span>© 2026 Timetrack · Gestion du temps</span><span>Dernière synchronisation : à l’instant</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App

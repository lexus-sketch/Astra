import { useEffect, useState, useRef } from 'react'
import { serverAPI } from '@/api/client'
import { io, Socket } from 'socket.io-client'

interface PanelProps {
  serverId: string
  serverName: string
}

export const CustomPterodactylPanel: React.FC<PanelProps> = ({ serverId }) => {
  const [activeTab, setActiveTab] = useState<'console' | 'files' | 'resources' | 'properties' | 'mods' | 'players'>('console')
  const [consoleOutput, setConsoleOutput] = useState<string[]>([])
  const [consoleInput, setConsoleInput] = useState('')
  const [files, setFiles] = useState<any[]>([])
  const [currentDirectory, setCurrentDirectory] = useState('/')
  const [stats, setStats] = useState<any>(null)
  const [properties, setProperties] = useState<Record<string, string>>({})
  const [editingProperty, setEditingProperty] = useState<{ key: string; value: string } | null>(null)
  const [mods, setMods] = useState<any[]>([])
  const [modrinthSearch, setModrinthSearch] = useState('')
  const [modrinthResults, setModrinthResults] = useState<any[]>([])
  const [version, setVersion] = useState('1.20.1')
  const [players, setPlayers] = useState<any[]>([])
  const consoleEndRef = useRef<HTMLDivElement>(null)
  const socketRef = useRef<Socket | null>(null)

  // Auto-scroll to bottom of console
  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [consoleOutput])

  // Initialize WebSocket connection for real-time updates
  useEffect(() => {
    const socket = io('http://localhost:3000', {
      auth: {
        token: localStorage.getItem('token')
      }
    })

    socketRef.current = socket

    socket.on('connect', () => {
      console.log('WebSocket connected')
      socket.emit('join-console', serverId)
    })

    socket.on('console-output', (data: any) => {
      setConsoleOutput((prev) => [...prev, data.message])
    })

    socket.on('server-stats', (data: any) => {
      setStats(data)
    })

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected')
    })

    return () => {
      socket.disconnect()
    }
  }, [serverId])

  // Load initial data
  useEffect(() => {
    loadServerStats()
    loadFiles()
    loadServerProperties()
    loadInstalledMods()
    loadServerVersion()
    loadPlayers()

    // Poll for updates every 2 seconds for real-time updates (fallback if WebSocket fails)
    const interval = setInterval(() => {
      loadServerStats()
      loadPlayers()
    }, 2000)

    return () => clearInterval(interval)
  }, [serverId])

  const loadServerStats = async () => {
    try {
      const response = await serverAPI.getServerStats(serverId)
      setStats(response.data)
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  const loadFiles = async () => {
    try {
      const response = await serverAPI.getServerFiles(serverId, currentDirectory)
      setFiles(response.data.files || [])
    } catch (error) {
      console.error('Error loading files:', error)
    }
  }

  const loadServerProperties = async () => {
    try {
      const response = await serverAPI.getServerProperties(serverId)
      setProperties(response.data)
    } catch (error) {
      console.error('Error loading properties:', error)
    }
  }

  const loadInstalledMods = async () => {
    try {
      const response = await serverAPI.getServerMods(serverId)
      setMods(response.data.mods || [])
    } catch (error) {
      console.error('Error loading mods:', error)
    }
  }

  const loadServerVersion = async () => {
    try {
      const response = await serverAPI.getServerVersion(serverId)
      setVersion(response.data.version || '1.20.1')
    } catch (error) {
      console.error('Error loading version:', error)
    }
  }

  const loadPlayers = async () => {
    try {
      const response = await serverAPI.getServerPlayers(serverId)
      setPlayers(response.data.players || [])
    } catch (error) {
      console.error('Error loading players:', error)
    }
  }

  const sendConsoleCommand = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!consoleInput.trim()) return

    setConsoleOutput([...consoleOutput, `> ${consoleInput}`])
    try {
      await serverAPI.sendServerCommand(serverId, consoleInput)
      setConsoleInput('')
    } catch (error) {
      console.error('Error sending command:', error)
    }
  }

  const searchModrinth = async () => {
    if (!modrinthSearch.trim()) return
    try {
      const response = await serverAPI.searchModrinthMods(serverId, modrinthSearch, version)
      setModrinthResults(response.data.mods || [])
    } catch (error) {
      console.error('Error searching mods:', error)
    }
  }

  const installMod = async (mod: any) => {
    try {
      // Get the download URL from Modrinth mod
      const modUrl = mod.versions?.[0]?.files?.[0]?.url || ''
      if (!modUrl) {
        alert('Could not find mod download link')
        return
      }

      await serverAPI.installServerMod(serverId, modUrl, mod.name)
      alert(`Installing ${mod.name}...`)
      setTimeout(loadInstalledMods, 2000)
    } catch (error) {
      console.error('Error installing mod:', error)
      alert('Failed to install mod')
    }
  }

  const uninstallMod = async (modName: string) => {
    if (!confirm(`Uninstall ${modName}?`)) return
    try {
      await serverAPI.uninstallServerMod(serverId, modName)
      alert('Mod uninstalled')
      loadInstalledMods()
    } catch (error) {
      console.error('Error uninstalling mod:', error)
    }
  }

  const updateProperty = async (key: string, value: string) => {
    try {
      await serverAPI.updateServerProperties(serverId, { [key]: value })
      setProperties({ ...properties, [key]: value })
      setEditingProperty(null)
      alert('Property updated')
    } catch (error) {
      console.error('Error updating property:', error)
    }
  }

  const changeVersion = async (newVersion: string) => {
    if (!confirm(`Change version to ${newVersion}? Server will restart.`)) return
    try {
      await serverAPI.setServerVersion(serverId, newVersion)
      setVersion(newVersion)
      alert('Version changed')
    } catch (error) {
      console.error('Error changing version:', error)
    }
  }

  const kickPlayer = async (playerName: string) => {
    if (!confirm(`Kick ${playerName}?`)) return
    try {
      await serverAPI.kickServerPlayer(serverId, playerName)
      alert(`${playerName} kicked`)
      loadPlayers()
    } catch (error) {
      console.error('Error kicking player:', error)
    }
  }

  const deleteFile = async (filePath: string) => {
    if (!confirm(`Delete ${filePath}?`)) return
    try {
      await serverAPI.deleteServerFile(serverId, filePath)
      loadFiles()
    } catch (error) {
      console.error('Error deleting file:', error)
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="w-full space-y-4">
      {/* Resource Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="card-glass border border-blue-500/20 p-4 rounded-lg">
          <p className="text-xs text-gray-400 mb-1">CPU</p>
          <p className="text-2xl font-bold text-blue-300">{stats?.cpu_absolute?.toFixed(2) || '0'}%</p>
        </div>
        <div className="card-glass border border-purple-500/20 p-4 rounded-lg">
          <p className="text-xs text-gray-400 mb-1">Memory</p>
          <p className="text-2xl font-bold text-purple-300">{formatBytes(stats?.memory_bytes || 0)}</p>
        </div>
        <div className="card-glass border border-pink-500/20 p-4 rounded-lg">
          <p className="text-xs text-gray-400 mb-1">Storage</p>
          <p className="text-2xl font-bold text-pink-300">{formatBytes(stats?.disk_bytes || 0)}</p>
        </div>
        <div className="card-glass border border-green-500/20 p-4 rounded-lg">
          <p className="text-xs text-gray-400 mb-1">Players Online</p>
          <p className="text-2xl font-bold text-green-300">{players.length}</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="card-glass border border-blue-500/20 rounded-xl overflow-hidden">
        <div className="flex border-b border-blue-500/20 bg-blue-950/20 overflow-x-auto">
          {[
            { id: 'console', label: '💻 Console', icon: '💻' },
            { id: 'files', label: '📁 Files', icon: '📁' },
            { id: 'resources', label: '📊 Resources', icon: '📊' },
            { id: 'properties', label: '⚙️ Properties', icon: '⚙️' },
            { id: 'mods', label: '🧩 Mods', icon: '🧩' },
            { id: 'players', label: '👥 Players', icon: '👥' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 font-semibold whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'text-blue-300 border-b-2 border-blue-500 bg-blue-950/30'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Console Tab */}
          {activeTab === 'console' && (
            <div className="space-y-4">
              <div className="bg-black rounded-lg p-4 h-96 overflow-y-auto border border-gray-700 font-mono text-sm">
                {consoleOutput.length === 0 ? (
                  <p className="text-gray-500">Server console output will appear here...</p>
                ) : (
                  <>
                    {consoleOutput.map((line, idx) => (
                      <div key={idx} className={line.startsWith('>') ? 'text-blue-400' : 'text-green-400'}>
                        {line}
                      </div>
                    ))}
                    <div ref={consoleEndRef} />
                  </>
                )}
              </div>

              <form onSubmit={sendConsoleCommand} className="flex gap-2">
                <input
                  type="text"
                  value={consoleInput}
                  onChange={(e) => setConsoleInput(e.target.value)}
                  placeholder="Enter command..."
                  className="flex-1 px-4 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                />
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-neon-blue transition font-semibold"
                >
                  Send
                </button>
              </form>
            </div>
          )}

          {/* Files Tab */}
          {activeTab === 'files' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-400">
                  📂 {currentDirectory || '/'}
                </p>
                {currentDirectory !== '/' && (
                  <button
                    onClick={() => setCurrentDirectory('/')}
                    className="text-blue-400 hover:text-blue-300 text-sm"
                  >
                    ← Back
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {files.length === 0 ? (
                  <p className="text-gray-400 text-sm">No files in this directory</p>
                ) : (
                  files.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-blue-950/20 border border-blue-500/20 rounded-lg hover:bg-blue-950/40 transition">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span>{file.is_file ? '📄' : '📁'}</span>
                        <span className="text-sm text-white truncate">{file.name}</span>
                        {file.is_file && <span className="text-xs text-gray-500">{formatBytes(file.size)}</span>}
                      </div>
                      {file.is_file && (
                        <button
                          onClick={() => deleteFile(file.name)}
                          className="text-red-400 hover:text-red-300 text-sm ml-2"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Resources Tab */}
          {activeTab === 'resources' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold mb-3">Server Resources</h3>
                <div className="space-y-4">
                  {/* CPU Usage */}
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">CPU Usage</span>
                      <span className="text-sm font-bold">{stats?.cpu_absolute || 0}%</span>
                    </div>
                    <div className="w-full bg-blue-950/30 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-blue-400 h-full rounded-full"
                        style={{ width: `${Math.min(stats?.cpu_absolute || 0, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Memory Usage */}
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Memory</span>
                      <span className="text-sm font-bold">{formatBytes(stats?.memory_bytes || 0)}</span>
                    </div>
                    <div className="w-full bg-purple-950/30 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-purple-400 h-full rounded-full"
                        style={{ width: `${Math.min((stats?.memory_bytes || 0) / (4 * 1024 * 1024 * 1024) * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Disk Usage */}
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Disk Storage</span>
                      <span className="text-sm font-bold">{formatBytes(stats?.disk_bytes || 0)}</span>
                    </div>
                    <div className="w-full bg-pink-950/30 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-pink-500 to-pink-400 h-full rounded-full"
                        style={{ width: `${Math.min((stats?.disk_bytes || 0) / (100 * 1024 * 1024 * 1024) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-green-950/20 border border-green-500/30 rounded-lg">
                <p className="text-sm text-green-300">
                  <span className="font-bold">Status:</span> Online & Running
                </p>
              </div>
            </div>
          )}

          {/* Properties Tab */}
          {activeTab === 'properties' && (
            <div className="space-y-4">
              <h3 className="font-bold">Server Properties</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {Object.entries(properties).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-3 bg-blue-950/20 border border-blue-500/20 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-mono text-gray-300">{key}</p>
                      <p className="text-sm text-gray-500">{value}</p>
                    </div>
                    <button
                      onClick={() => setEditingProperty({ key, value })}
                      className="px-3 py-1 bg-blue-600/50 text-blue-300 rounded text-sm hover:bg-blue-600/70 transition"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>

              {editingProperty && (
                <div className="p-4 bg-yellow-950/20 border border-yellow-500/30 rounded-lg space-y-2">
                  <p className="text-sm font-bold">{editingProperty.key}</p>
                  <input
                    type="text"
                    value={editingProperty.value}
                    onChange={(e) => setEditingProperty({ ...editingProperty, value: e.target.value })}
                    className="w-full px-3 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white focus:outline-none focus:border-blue-500 transition text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateProperty(editingProperty.key, editingProperty.value)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingProperty(null)}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mods Tab */}
          {activeTab === 'mods' && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                {/* Installed Mods */}
                <div className="md:col-span-1 space-y-2">
                  <h4 className="font-bold text-sm">Installed Mods</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {mods.length === 0 ? (
                      <p className="text-xs text-gray-500">No mods installed</p>
                    ) : (
                      mods.map((mod, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-blue-950/20 border border-blue-500/20 rounded text-xs">
                          <span className="truncate">{mod.name}</span>
                          <button
                            onClick={() => uninstallMod(mod.name)}
                            className="text-red-400 hover:text-red-300 text-xs ml-1"
                          >
                            ✕
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Mod Browser */}
                <div className="md:col-span-2 space-y-3">
                  <h4 className="font-bold text-sm">Browse Modrinth</h4>

                  {/* Version Selector */}
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Minecraft Version</label>
                    <select
                      value={version}
                      onChange={(e) => changeVersion(e.target.value)}
                      className="w-full px-3 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500 transition"
                    >
                      <option value="1.20.1">1.20.1</option>
                      <option value="1.20">1.20</option>
                      <option value="1.19.2">1.19.2</option>
                      <option value="1.18.2">1.18.2</option>
                    </select>
                  </div>

                  {/* Search */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={modrinthSearch}
                      onChange={(e) => setModrinthSearch(e.target.value)}
                      placeholder="Search mods..."
                      className="flex-1 px-3 py-2 bg-blue-950/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm"
                    />
                    <button
                      onClick={searchModrinth}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                    >
                      Search
                    </button>
                  </div>

                  {/* Results */}
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {modrinthResults.map((mod, idx) => (
                      <div key={idx} className="p-2 bg-purple-950/20 border border-purple-500/20 rounded text-xs space-y-1">
                        <div className="font-semibold text-purple-300">{mod.name}</div>
                        <p className="text-gray-400 line-clamp-2">{mod.description}</p>
                        <button
                          onClick={() => installMod(mod)}
                          className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-xs"
                        >
                          Install
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Players Tab */}
          {activeTab === 'players' && (
            <div className="space-y-4">
              <h3 className="font-bold">Online Players ({players.length})</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {players.length === 0 ? (
                  <p className="text-gray-400 text-sm">No players online</p>
                ) : (
                  players.map((player, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-green-950/20 border border-green-500/20 rounded-lg">
                      <div className="flex items-center gap-2">
                        <span>👤</span>
                        <span className="text-sm font-semibold">{player.name}</span>
                        <span className="text-xs text-gray-500">{player.uuid}</span>
                      </div>
                      <button
                        onClick={() => kickPlayer(player.name)}
                        className="px-3 py-1 bg-red-600/50 text-red-300 rounded text-sm hover:bg-red-600/70 transition"
                      >
                        Kick
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

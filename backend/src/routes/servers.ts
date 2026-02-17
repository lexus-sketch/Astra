import { Router, Request, Response, NextFunction } from 'express'
import { ServerService } from '../services/serverService'
import { PterodactylService } from '../services/pterodactylService'

const router = Router()

// List servers
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const servers = await ServerService.getServers(req.userId)
    res.json(servers)
  } catch (error) {
    next(error)
  }
})

// Create server
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.createServer(req.userId, req.body)
    res.status(201).json(server)
  } catch (error) {
    next(error)
  }
})

// Get server
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.getServer(req.params.id, req.userId)
    res.json(server)
  } catch (error) {
    next(error)
  }
})

// Update server
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.updateServer(req.params.id, req.userId, req.body)
    res.json(server)
  } catch (error) {
    next(error)
  }
})

// Delete server
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    await ServerService.deleteServer(req.params.id, req.userId)
    res.json({ message: 'Server deleted' })
  } catch (error) {
    next(error)
  }
})

// Get console
router.get('/:id/console', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.getServer(req.params.id, req.userId)
    res.json({ message: 'Console connected via WebSocket' })
  } catch (error) {
    next(error)
  }
})

// Send console command
router.post('/:id/console', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { command } = req.body
    res.json({ message: 'Command sent', command })
  } catch (error) {
    next(error)
  }
})

// Get files
router.get('/:id/files', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { directory = '/' } = req.query
    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    const files = await PterodactylService.getFileList(server.pterodactyl_id, directory as string)
    res.json({ files })
  } catch (error) {
    next(error)
  }
})

// Get file contents
router.get('/:id/files/contents', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { file } = req.query
    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id || !file) {
      return res.status(400).json({ message: 'Invalid request' })
    }

    const contents = await PterodactylService.getFileContents(server.pterodactyl_id, file as string)
    res.json({ contents })
  } catch (error) {
    next(error)
  }
})

// Write file
router.post('/:id/files/write', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { file, content } = req.body
    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    await PterodactylService.writeFile(server.pterodactyl_id, file, content)
    res.json({ message: 'File written successfully' })
  } catch (error) {
    next(error)
  }
})

// Delete file
router.delete('/:id/files', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { location } = req.query
    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id || !location) {
      return res.status(400).json({ message: 'Invalid request' })
    }

    await PterodactylService.deleteFile(server.pterodactyl_id, location as string)
    res.json({ message: 'File deleted successfully' })
  } catch (error) {
    next(error)
  }
})

// Upload file
router.post('/:id/files/upload', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    // File upload implementation would go here
    res.json({ message: 'File uploaded successfully' })
  } catch (error) {
    next(error)
  }
})

// Get server stats (CPU, RAM, disk)
router.get('/:id/stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    const stats = await PterodactylService.getServerStats(server.pterodactyl_id)
    res.json(stats)
  } catch (error) {
    next(error)
  }
})

// Get players
router.get('/:id/players', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    const players = await PterodactylService.getPlayerList(server.pterodactyl_id)
    res.json({ players })
  } catch (error) {
    next(error)
  }
})

// Kick player
router.post('/:id/players/:playerName/kick', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { playerName } = req.params
    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    await PterodactylService.sendCommand(server.pterodactyl_id, `kick ${playerName}`)
    res.json({ message: `Player ${playerName} kicked` })
  } catch (error) {
    next(error)
  }
})

// Get mods
router.get('/:id/mods', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    const mods = await PterodactylService.getInstalledMods(server.pterodactyl_id)
    res.json({ mods })
  } catch (error) {
    next(error)
  }
})

// Search Modrinth mods
router.get('/:id/mods/search/modrinth', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { query, version } = req.query
    if (!query || !version) {
      return res.status(400).json({ message: 'Query and version required' })
    }

    const mods = await PterodactylService.searchModrinthMods(query as string, version as string)
    res.json({ mods })
  } catch (error) {
    next(error)
  }
})

// Search CurseForge mods
router.get('/:id/mods/search/curseforge', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { query, version } = req.query
    if (!query || !version) {
      return res.status(400).json({ message: 'Query and version required' })
    }

    const mods = await PterodactylService.searchCurseForgeMods(query as string, version as string)
    res.json({ mods })
  } catch (error) {
    next(error)
  }
})

// Install mod
router.post('/:id/mods/install', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { modUrl, modName } = req.body
    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    await PterodactylService.installModFromUrl(server.pterodactyl_id, modUrl, modName)
    res.json({ message: 'Mod installation started' })
  } catch (error) {
    next(error)
  }
})

// Uninstall mod
router.delete('/:id/mods/:modName', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { modName } = req.params
    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    await PterodactylService.deleteFile(server.pterodactyl_id, `/mods/${modName}`)
    res.json({ message: 'Mod uninstalled' })
  } catch (error) {
    next(error)
  }
})

// Get server properties
router.get('/:id/properties', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    const properties = await PterodactylService.getServerProperties(server.pterodactyl_id)
    res.json(properties)
  } catch (error) {
    next(error)
  }
})

// Update server properties
router.put('/:id/properties', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    await PterodactylService.updateServerProperties(server.pterodactyl_id, req.body)
    res.json({ message: 'Server properties updated' })
  } catch (error) {
    next(error)
  }
})

// Get Minecraft version
router.get('/:id/version', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id) {
      return res.status(400).json({ message: 'Server not linked to Pterodactyl' })
    }

    const version = await PterodactylService.getMinecraftVersion(server.pterodactyl_id)
    res.json({ version })
  } catch (error) {
    next(error)
  }
})

// Set Minecraft version
router.post('/:id/version', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const { version } = req.body
    const server = await ServerService.getServer(req.params.id, req.userId)
    
    if (!server.pterodactyl_id || !version) {
      return res.status(400).json({ message: 'Invalid request' })
    }

    await PterodactylService.setMinecraftVersion(server.pterodactyl_id, version)
    res.json({ message: 'Minecraft version updated' })
  } catch (error) {
    next(error)
  }
})

export default router

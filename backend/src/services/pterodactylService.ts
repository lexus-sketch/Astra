import axios from 'axios'
import { pterodactylConfig } from '../config'
import logger from '../config/logger'
import { query } from '../config/database'

interface PterodactylServer {
  object: string
  attributes: {
    id: number
    external_id: string
    uuid: string
    identifier: string
    name: string
    description: string
    status: string
    suspended: boolean
    limits: {
      memory: number
      swap: number
      disk: number
      io: number
      cpu: number
      threads: string | null
    }
    relationships?: {
      owner?: { attributes: { email: string } }
    }
  }
}

export class PterodactylService {
  private static client = axios.create({
    baseURL: pterodactylConfig.baseUrl,
    headers: {
      Authorization: `Bearer ${pterodactylConfig.apiKey}`,
      'Content-Type': 'application/json'
    }
  })

  static async createServer(
    ownerEmail: string,
    serverName: string,
    memory: number,
    disk: number,
    cpu: number,
    port: number
  ): Promise<PterodactylServer> {
    try {
      const response = await this.client.post('/api/application/servers', {
        external_id: `astra_${Date.now()}`,
        name: serverName,
        user_id: 1, // Default admin user in Pterodactyl
        egg_id: parseInt(pterodactylConfig.eggId),
        docker_image: 'ghcr.io/pterodactyl/yolks:java_17',
        startup: 'java -Xmx{{SERVER_MEMORY}}M -Xms128M -jar server.jar nogui',
        environment: {
          SERVER_JARFILE: 'server.jar',
          MINECRAFT_VERSION: 'latest',
          GAMEMODE: 'survival',
          DIFFICULTY: 'normal',
          PVP: 'true',
          SPAWN_ANIMALS: 'true',
          SPAWN_MONSTERS: 'true',
          ANNOUNCE_PLAYER_ACHIEVEMENTS: 'true'
        },
        limits: {
          memory,
          swap: 0,
          disk,
          io: 500,
          cpu,
          threads: null
        },
        feature_limits: {
          backups: 3,
          databases: 1
        },
        ports: [
          {
            port_range: `${port}-${port}`,
            assigned: true
          }
        ]
      })

      logger.info(`Server created in Pterodactyl: ${serverName}`)
      return response.data.data
    } catch (error) {
      logger.error('Error creating Pterodactyl server:', error)
      throw new Error('Failed to create server in Pterodactyl')
    }
  }

  static async getServer(
    pterodactylServerId: number
  ): Promise<PterodactylServer> {
    try {
      const response = await this.client.get(
        `/api/application/servers/${pterodactylServerId}`
      )
      return response.data.data
    } catch (error) {
      logger.error(
        'Error fetching Pterodactyl server:',
        error
      )
      throw new Error('Failed to fetch server details')
    }
  }

  static async sendCommand(
    serverId: number,
    command: string
  ): Promise<void> {
    try {
      await this.client.post(`/api/client/servers/${serverId}/command`, {
        command
      })
      logger.info(`Command sent to server ${serverId}: ${command}`)
    } catch (error) {
      logger.error('Error sending command to Pterodactyl server:', error)
      throw new Error('Failed to send command')
    }
  }

  static async deleteServer(pterodactylServerId: number): Promise<void> {
    try {
      await this.client.delete(
        `/api/application/servers/${pterodactylServerId}?force=true`
      )
      logger.info(`Server deleted from Pterodactyl: ${pterodactylServerId}`)
    } catch (error) {
      logger.error('Error deleting Pterodactyl server:', error)
      throw new Error('Failed to delete server')
    }
  }

  // Get server stats and resource usage
  static async getServerStats(serverId: string): Promise<any> {
    try {
      const response = await this.client.get(`/api/client/servers/${serverId}/resources`)
      return response.data.data
    } catch (error) {
      logger.error('Error fetching server stats:', error)
      return { cpu_absolute: 0, memory_bytes: 0, disk_bytes: 0, network: { rx_bytes: 0, tx_bytes: 0 } }
    }
  }

  // Get file list
  static async getFileList(serverId: string, directory: string = '/'): Promise<any[]> {
    try {
      const response = await this.client.get(`/api/client/servers/${serverId}/files/list`, {
        params: { directory }
      })
      return response.data.data
    } catch (error) {
      logger.error('Error fetching file list:', error)
      return []
    }
  }

  // Get file contents
  static async getFileContents(serverId: string, filePath: string): Promise<string> {
    try {
      const response = await this.client.get(`/api/client/servers/${serverId}/files/contents`, {
        params: { file: filePath }
      })
      return response.data
    } catch (error) {
      logger.error('Error fetching file contents:', error)
      return ''
    }
  }

  // Write file contents
  static async writeFile(serverId: string, filePath: string, contents: string): Promise<void> {
    try {
      await this.client.post(`/api/client/servers/${serverId}/files/write`, {
        file: filePath,
        content: contents
      })
      logger.info(`File written: ${filePath}`)
    } catch (error) {
      logger.error('Error writing file:', error)
      throw new Error('Failed to write file')
    }
  }

  // Delete file or directory
  static async deleteFile(serverId: string, location: string): Promise<void> {
    try {
      await this.client.post(`/api/client/servers/${serverId}/files/delete`, {
        root: '/',
        files: [location]
      })
      logger.info(`File deleted: ${location}`)
    } catch (error) {
      logger.error('Error deleting file:', error)
      throw new Error('Failed to delete file')
    }
  }

  // Get server.properties
  static async getServerProperties(serverId: string): Promise<Record<string, string>> {
    try {
      const contents = await this.getFileContents(serverId, 'server.properties')
      const properties: Record<string, string> = {}
      
      contents.split('\n').forEach((line: string) => {
        if (line && !line.startsWith('#')) {
          const [key, value] = line.split('=')
          if (key) properties[key.trim()] = value?.trim() || ''
        }
      })
      
      return properties
    } catch (error) {
      logger.error('Error fetching server properties:', error)
      return {}
    }
  }

  // Update server.properties
  static async updateServerProperties(serverId: string, properties: Record<string, string>): Promise<void> {
    try {
      let contents = await this.getFileContents(serverId, 'server.properties')
      
      Object.entries(properties).forEach(([key, value]) => {
        const regex = new RegExp(`^${key}=.*$`, 'm')
        if (regex.test(contents)) {
          contents = contents.replace(regex, `${key}=${value}`)
        } else {
          contents += `\n${key}=${value}`
        }
      })
      
      await this.writeFile(serverId, 'server.properties', contents)
    } catch (error) {
      logger.error('Error updating server properties:', error)
      throw new Error('Failed to update server properties')
    }
  }

  // Get list of online players
  static async getPlayerList(serverId: string): Promise<any[]> {
    try {
      // This would require the server to have a plugin that reports players
      // For now, returning mock data structure
      return []
    } catch (error) {
      logger.error('Error fetching player list:', error)
      return []
    }
  }

  // Search Modrinth for mods
  static async searchModrinthMods(query: string, minecraft_version: string): Promise<any[]> {
    try {
      const response = await axios.get('https://api.modrinth.com/v2/search', {
        params: {
          query,
          facets: `[["versions:${minecraft_version}"],["project_type:mod"]]`,
          limit: 20
        }
      })
      return response.data.hits || []
    } catch (error) {
      logger.error('Error searching Modrinth:', error)
      return []
    }
  }

  // Search CurseForge for mods
  static async searchCurseForgeMods(query: string, gameVersion: string): Promise<any[]> {
    try {
      // CurseForge has rate limits and requires API key, using mock data for now
      return []
    } catch (error) {
      logger.error('Error searching CurseForge:', error)
      return []
    }
  }

  // Get installed mods/plugins from mods folder
  static async getInstalledMods(serverId: string): Promise<any[]> {
    try {
      const files = await this.getFileList(serverId, '/mods')
      return files.filter(f => f.name.endsWith('.jar')).map(f => ({
        name: f.name,
        size: f.size,
        modifiedAt: f.modified
      }))
    } catch (error) {
      logger.error('Error fetching installed mods:', error)
      return []
    }
  }

  // Download and install mod from URL
  static async installModFromUrl(serverId: string, modUrl: string, modName: string): Promise<void> {
    try {
      const response = await axios.get(modUrl, { responseType: 'arraybuffer' })
      // Note: direct binary upload to Pterodactyl requires upload endpoint
      // This is a simplified implementation
      logger.info(`Mod installation initiated: ${modName}`)
    } catch (error) {
      logger.error('Error installing mod:', error)
      throw new Error('Failed to install mod')
    }
  }

  // Get Minecraft server version
  static async getMinecraftVersion(serverId: string): Promise<string> {
    try {
      const properties = await this.getServerProperties(serverId)
      // Extract from server logs or properties
      return properties['server-version'] || 'unknown'
    } catch (error) {
      logger.error('Error fetching Minecraft version:', error)
      return 'unknown'
    }
  }

  // Set Minecraft version
  static async setMinecraftVersion(serverId: string, version: string): Promise<void> {
    try {
      await this.updateServerProperties(serverId, {
        'server-version': version
      })
    } catch (error) {
      logger.error('Error setting Minecraft version:', error)
      throw new Error('Failed to set Minecraft version')
    }
  }
}

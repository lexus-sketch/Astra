import { query } from '../config/database'
import { serverConfig } from '../config'
import logger from '../config/logger'
import { PterodactylService } from './pterodactylService'

export interface Server {
  id: string
  userId: string
  name: string
  gameType: string
  pterodactylId: string
  status: string
  ipAddress: string
  port: number
  version: string
  createdAt: string
}

export class ServerService {
  static async createServer(
    userId: string,
    serverData: {
      name: string
      gameType: string
      port: number
      memory: number
      storage: number
      cpu: number
      version: string
    }
  ): Promise<Server> {
    try {
      // Check server limit
      const serverCount = await query(
        'SELECT COUNT(*) as count FROM servers WHERE user_id = $1',
        [userId]
      )

      if (serverCount.rows[0].count >= serverConfig.maxServersPerUser) {
        throw new Error(
          `Maximum ${serverConfig.maxServersPerUser} servers per user`
        )
      }

      // Get user email
      const userResult = await query('SELECT email FROM users WHERE id = $1', [
        userId
      ])
      const userEmail = userResult.rows[0].email

      // Create server in Pterodactyl
      const pterodactylServer = await PterodactylService.createServer(
        userEmail,
        serverData.name,
        serverData.memory,
        serverData.storage,
        serverData.cpu,
        serverData.port
      )

      // Store in database
      const result = await query(
        `INSERT INTO servers (user_id, name, game_type, pterodactyl_id, status, port, version)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, user_id, name, game_type, pterodactyl_id, status, port, version, created_at`,
        [
          userId,
          serverData.name,
          serverData.gameType,
          pterodactylServer.attributes.id,
          'starting',
          serverData.port,
          serverData.version
        ]
      )

      logger.info(`Server created: ${serverData.name}`)
      return result.rows[0]
    } catch (error) {
      logger.error('Server creation error:', error)
      throw error
    }
  }

  static async getServers(userId: string): Promise<Server[]> {
    const result = await query(
      'SELECT * FROM servers WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    )
    return result.rows
  }

  static async getServer(
    serverId: string,
    userId: string
  ): Promise<Server> {
    const result = await query(
      'SELECT * FROM servers WHERE id = $1 AND user_id = $2',
      [serverId, userId]
    )

    if (result.rows.length === 0) {
      throw new Error('Server not found')
    }

    return result.rows[0]
  }

  static async updateServer(
    serverId: string,
    userId: string,
    updates: Partial<Server>
  ): Promise<Server> {
    // Verify ownership
    await this.getServer(serverId, userId)

    const fields: string[] = []
    const values: any[] = []
    let paramCount = 1

    for (const [key, value] of Object.entries(updates)) {
      if (
        value !== undefined &&
        ['name', 'status', 'version'].includes(key)
      ) {
        fields.push(`${key} = $${paramCount}`)
        values.push(value)
        paramCount++
      }
    }

    if (fields.length === 0) {
      return this.getServer(serverId, userId)
    }

    values.push(serverId)

    const result = await query(
      `UPDATE servers SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramCount} RETURNING *`,
      values
    )

    return result.rows[0]
  }

  static async deleteServer(
    serverId: string,
    userId: string
  ): Promise<void> {
    const server = await this.getServer(serverId, userId)

    // Delete from Pterodactyl
    try {
      await PterodactylService.deleteServer(
        parseInt(server.pterodactylId)
      )
    } catch (error) {
      logger.error('Error deleting from Pterodactyl:', error)
    }

    // Delete from database
    await query('DELETE FROM servers WHERE id = $1', [serverId])
    logger.info(`Server deleted: ${serverId}`)
  }
}

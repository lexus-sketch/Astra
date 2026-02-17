#!/bin/bash

# Get current user
CURRENT_USER=$(whoami)

# Add passwordless sudo for systemctl and apt commands
echo "Setting up passwordless sudo for: $CURRENT_USER"

# Create sudoers file entry (safe method)
echo "$CURRENT_USER ALL=(ALL) NOPASSWD: /usr/bin/systemctl, /usr/bin/apt-get, /usr/bin/apt, /usr/bin/psql, /usr/bin/sudo" | sudo tee /etc/sudoers.d/$CURRENT_USER > /dev/null

# Set proper permissions on sudoers file
sudo chmod 0440 /etc/sudoers.d/$CURRENT_USER

echo "✓ Passwordless sudo configured for $CURRENT_USER"
echo "✓ You can now run: sudo systemctl, sudo apt-get, etc without password"

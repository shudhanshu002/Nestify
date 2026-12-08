variable "project_name" {
  description = "Project slug used for naming AWS resources"
  type        = string
  default     = "nestify"
}

variable "environment" {
  description = "Deployment environment (dev, staging, production)"
  type        = string
  default     = "production"

  validation {
    condition     = contains(["dev", "staging", "production"], var.environment)
    error_message = "Environment must be one of: dev, staging, production."
  }
}

variable "aws_region" {
  description = "Primary AWS region (Mumbai ap-south-1 recommended for Indian users)"
  type        = string
  default     = "ap-south-1"
}

variable "vpc_cidr" {
  description = "CIDR block for Nestify VPC"
  type        = string
  default     = "10.20.0.0/16"
}

variable "instance_type" {
  description = "EC2 instance size for Nestify Node.js + Nginx + Vite build host"
  type        = string
  default     = "t3.small"
}

variable "ssh_key_name" {
  description = "Existing AWS EC2 KeyPair name for SSH access (optional if using SSM)"
  type        = string
  default     = ""
}

variable "allowed_ssh_cidrs" {
  description = "CIDR ranges permitted to reach SSH port 22"
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "domain_name" {
  description = "Public domain name served by Nginx (use _ if accessing by EC2 public IP)"
  type        = string
  default     = "_"
}

variable "repo_url" {
  description = "Git repository URL cloned by Puppet during node configuration"
  type        = string
  default     = "https://github.com/shudhanshu002/Nestify.git"
}

variable "repo_branch" {
  description = "Git branch deployed on target infrastructure"
  type        = string
  default     = "main"
}

variable "backend_port" {
  description = "Express + Socket.io backend port"
  type        = number
  default     = 5000
}

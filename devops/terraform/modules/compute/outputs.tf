output "instance_id" {
  value = aws_instance.app_host.id
}

output "public_ip" {
  value = aws_eip.app_host.public_ip
}

output "public_dns" {
  value = aws_instance.app_host.public_dns
}

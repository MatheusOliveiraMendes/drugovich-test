import { Component } from '@angular/core';
import { Client, ClientStatus } from 'src/app/core/model/client.model';
import { ClientService } from 'src/app/core/service/client.service';

@Component({
  selector: 'app-list-client',
  templateUrl: './list-client.component.html',
  styleUrls: ['./list-client.component.scss']
})
export class ListClientComponent {

  clients: Client[] = [];

  private readonly statusTranslations: Record<ClientStatus | string, string> = {
    Ativo: 'Active',
    Inativo: 'Inactive',
    Active: 'Active',
    Inactive: 'Inactive'
  };

  constructor(private clientService: ClientService) {}

  ngOnInit() {
    this.clientService.fetchClients()
      .subscribe((res) => this.clients = res);
  }

  statusLabel(status: ClientStatus | string): string {
    return this.statusTranslations[status] || status;
  }

  isInactive(status: ClientStatus | string): boolean {
    return status === 'Inativo' || status === 'Inactive';
  }

  onDelete(client: Client): void {
    if (!client.id) {
      return;
    }

    const confirmed = window.confirm(`Delete client "${client.name}"? This action cannot be undone.`);
    if (!confirmed) {
      return;
    }

    this.clientService.deleteClient(client.id).subscribe({
      next: () => {
        this.clients = this.clients.filter(item => item.id !== client.id);
      }
    });
  }
}

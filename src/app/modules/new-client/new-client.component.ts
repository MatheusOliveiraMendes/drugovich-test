import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientStatus } from 'src/app/core/model/client.model';
import { ClientService } from 'src/app/core/service/client.service';

@Component({
  selector: 'app-new-client',
  templateUrl: './new-client.component.html',
  styleUrls: ['./new-client.component.scss']
})
export class NewClientComponent {

  clientId?: number;
  isEditing = false;

  readonly statusOptions: Array<{ label: string; value: ClientStatus; description: string; inputId: string }> = [
    {
      label: 'Active',
      value: 'Ativo',
      description: 'Visible and available across the platform.',
      inputId: 'status-active'
    },
    {
      label: 'Inactive',
      value: 'Inativo',
      description: 'Keeps the record without granting access.',
      inputId: 'status-inactive'
    }
  ];

  client = new FormGroup({
    name: new FormControl("", { nonNullable: true, validators: [Validators.required] }),
    cnpj: new FormControl("", { nonNullable: true, validators: [Validators.required, Validators.minLength(14)] }),
    status: new FormControl<ClientStatus>("Ativo", { nonNullable: true }),
  });

  constructor(
    private clientService: ClientService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const idParam = params['id'];
      const parsedId = idParam !== undefined ? Number(idParam) : undefined;
      const hasValidId = parsedId !== undefined && !Number.isNaN(parsedId);

      this.clientId = hasValidId ? parsedId : undefined;
      this.isEditing = hasValidId;

      if (this.clientId !== undefined) {
        this.clientService.fetchClient(this.clientId)
          .subscribe(client => this.client.patchValue({
            ...client,
            status: this.normalizeStatus(client.status)
          }));
      }
    });
  }

  submitClient() {
    if (this.client.invalid) return;
    this.saveClient();
  }

  saveClient() {
    if (this.clientId !== undefined) {
      this.clientService.updateClient(this.clientId, this.client.getRawValue())
        .subscribe({
          next: (res) => {
            this.client.patchValue({
              ...res,
              status: this.normalizeStatus(res.status)
            }, { emitEvent: false });
            this.navigateToList();
          }
        });
    } else {
      this.clientService.createClient(this.client.getRawValue())
        .subscribe({
          next: (res) => {
            this.client.patchValue({
              ...res,
              status: this.normalizeStatus(res.status)
            }, { emitEvent: false });
            this.navigateToList();
          }
        });
    }
  }

  private normalizeStatus(status: ClientStatus): ClientStatus {
    if (status === 'Active') return 'Ativo';
    if (status === 'Inactive') return 'Inativo';
    return status;
  }

  private navigateToList(): void {
    this.router.navigate(['/clientes']);
  }
}

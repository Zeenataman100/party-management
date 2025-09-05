import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { switchMap } from 'rxjs';
import { PartyService } from 'src/app/core/services/party.service';

@Component({
  selector: 'app-party-form',
  templateUrl: './party-form.component.html',
  styleUrls: ['./party-form.component.css']
})
export class PartyFormComponent implements OnInit {
form = this.fb.group({
  id: [null],
  name: ['', Validators.required],
  company_name: [''],
  mobile_no: ['', [Validators.pattern(/^\d{10}$/)]],
  email: ['', [Validators.email]],
  remark: [''],
  credit_limit: [0],
  opening_balance: [0],
  opening_balance_type: ['Cr'],
  gstin: ['', Validators.required], 
  address: this.fb.array([]),
  bank_id: this.fb.array([])
});

  loading = false;
  editing = false;

  constructor(
    private fb: FormBuilder,
    private svc: PartyService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editing = true;
      this.loading = true;
      this.svc.getById(+id).subscribe({
        next: res => {
          this.loading = false;
          const party = res?.data || (Array.isArray(res) ? res[0] : res);
          if (party) {
            this.form.patchValue(party);
            // addresses
            (party.address || []).forEach((a: any) => this.addAddress(a));
            (party.bank_id || []).forEach((b: any) => this.addBank(b));
          }
        },
        error: () => { this.loading = false; this.snack.open('Failed to load'); }
      });
    } else {
      // default single address row
      this.addAddress();
    }
  }

  addressArray() { return this.form.get('address') as FormArray; }
  bankArray() { return this.form.get('bank_id') as FormArray; }

  addAddress(addr?: any) {
  this.addressArray().push(this.fb.group({
    address_line_1: [addr?.address_line_1 || '', Validators.required],
    address_line_2: [addr?.address_line_2 || ''],
    pincode: [addr?.pincode || '', Validators.pattern(/^\d{5,6}$/)],
    city: [addr?.city || '', Validators.required],       
    state: [addr?.state || '', Validators.required],     
    country: [addr?.country || '', Validators.required], 
    address_type: [addr?.address_type || 'Shipping']
  }));
}

  removeAddress(i: number) { this.addressArray().removeAt(i); }

  addBank(b?: any) {
    this.bankArray().push(this.fb.group({
      bank_name: [b?.bank_name || ''],
      branch_name: [b?.branch_name || ''],
      account_no: [b?.account_no || ''],
      account_holder_name: [b?.account_holder_name || ''],
      bank_ifsc_code: [b?.bank_ifsc_code || '']
    }));
  }
  removeBank(i: number) { this.bankArray().removeAt(i); }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    const payload = this.form.value;
    if (this.editing && payload.id) {
      this.svc.update(payload.id, payload).subscribe({
        next: () => { this.loading = false; this.snack.open('Updated', 'Close', { duration: 1500 }); this.router.navigate(['/parties']); },
        error: () => { this.loading = false; this.snack.open('Update failed', 'Close', { duration: 2000 }); }
      });
    } else {
      this.svc.create(payload).subscribe({
        next: () => { this.loading = false; this.snack.open('Created', 'Close', { duration: 1500 }); this.router.navigate(['/parties']); },
        error: () => { this.loading = false; this.snack.open('Create failed', 'Close', { duration: 2000 }); }
      });
    }
  }
}

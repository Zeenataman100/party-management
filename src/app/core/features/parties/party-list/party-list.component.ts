import { Component, OnInit, ViewChild } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';

import { debounceTime, distinctUntilChanged, Subject, switchMap } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { ChangeDetectionStrategy } from '@angular/core';
import { PartyService } from 'src/app/core/services/party.service';
import { ConfirmDialogComponent } from 'src/app/core/shared/components/confirm-dialog/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-party-list',
  templateUrl: './party-list.component.html',
  styleUrls: ['./party-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PartyListComponent implements OnInit {
 displayedColumns: string[] = ['name', 'company', 'mobile', 'email', 'actions'];
  data: any[] = [];
  total = 0;
  pageSize = 10;
  pageIndex = 0;
  loading = false;
  search$ = new Subject<string>();
  currentSearch = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private svc: PartyService,
    private snack: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadParties();
    this.search$.pipe(debounceTime(400), distinctUntilChanged(), switchMap((q) => {
      this.currentSearch = q;
      this.pageIndex = 0;
      return this.svc.list(1, this.pageSize, q);
    })).subscribe({
      next: res => this.handleListResponse(res),
      error: err => this.snack.open('Search failed', 'Close', { duration: 2000 })
    });
  }

  loadParties(page = 1) {
    this.loading = true;
    this.svc.list(page, this.pageSize, this.currentSearch).subscribe({
      next: res => this.handleListResponse(res),
      error: () => { this.snack.open('Failed to load', 'Close', { duration: 2000 }); this.loading = false; }
    });
  }

  handleListResponse(res: any) {
    this.loading = false;
    this.data = res?.results || res?.data || res;
    this.total = res?.count || res?.total || (Array.isArray(this.data) ? this.data.length : 0);
  }

  onPage(e: any) {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.loadParties(this.pageIndex + 1);
  }

  confirmDelete(row: any) {
    const ref = this.dialog.open(ConfirmDialogComponent, { data: { title: 'Delete', message: `Delete ${row.name}?` }});
    ref.afterClosed().subscribe(result => {
      if (result) {
        this.svc.delete(row.id).subscribe({
          next: () => {
            this.snack.open('Deleted', 'Close', { duration: 1500 });
            this.loadParties(this.pageIndex + 1);
          },
          error: () => this.snack.open('Delete failed', 'Close', { duration: 2000 })
        });
      }
    });
  }
}

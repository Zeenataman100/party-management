import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PartyService } from 'src/app/core/services/party.service';

@Component({
  selector: 'app-party-view',
 templateUrl: './party-view.component.html',
  styleUrls: ['./party-view.component.css'],
})
export class PartyViewComponent implements OnInit {
  party: any;
  constructor(private route: ActivatedRoute, private svc: PartyService, private snack: MatSnackBar, private router: Router) {}
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.svc.getById(+id).subscribe({
        next: res => this.party = res?.data || (Array.isArray(res) ? res[0] : res),
        error: () => this.snack.open('Failed to load')
      });
    } else {
      this.router.navigate(['/parties']);
    }
  }
}

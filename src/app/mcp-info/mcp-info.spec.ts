import { ComponentFixture, TestBed } from '@angular/core/testing';

import { McpInfo } from './mcp-info';

describe('McpInfo', () => {
  let component: McpInfo;
  let fixture: ComponentFixture<McpInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [McpInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(McpInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

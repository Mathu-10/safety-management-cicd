from datetime import datetime, date, timedelta, timezone
from sqlalchemy.orm import Session
from app.database.session import SessionLocal, engine
from app.database.base import Base
from app.core.security import get_password_hash
from app.models.user import User
from app.models.department import Department
from app.models.employee import Employee
from app.models.hazard import HazardReport
from app.models.incident import IncidentReport
from app.models.corrective_action import CorrectiveAction
from app.models.training import TrainingProgram, TrainingRecord
from app.models.notification import Notification
from app.models.audit_log import AuditLog

def seed_database():
    print("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # Check if already seeded
        if db.query(User).filter(User.email == "admin@safetrack.com").first():
            print("Database already contains seed data. Skipping...")
            return

        print("Seeding departments...")
        departments_data = [
            Department(name="Manufacturing & Assembly", code="MFG", description="Primary assembly lines and heavy machinery operations", head_name="Robert Chen", location="Building A - Shop Floor"),
            Department(name="Chemical Processing & Lab", code="CHEM", description="Hazardous chemical synthesis, storage, and testing facility", head_name="Dr. Elena Rostova", location="Facility B - Zone 3"),
            Department(name="Warehouse & Logistics", code="WHS", description="Material receiving, forklift staging, and dispatch center", head_name="James Kowalski", location="Distribution Hub C"),
            Department(name="Maintenance & Engineering", code="ENG", description="Facility infrastructure, electrical grids, and machine tooling", head_name="Thomas Wright", location="Utility Block D"),
            Department(name="Quality & Environmental Health", code="EHS", description="EHS compliance, inspection audits, and safety governance", head_name="Sarah Connor", location="Admin Tower 2"),
        ]
        db.add_all(departments_data)
        db.commit()
        for d in departments_data:
            db.refresh(d)
        
        mfg_dept, chem_dept, whs_dept, eng_dept, ehs_dept = departments_data

        print("Seeding users & employee profiles...")
        default_pwd = get_password_hash("Password123!")

        # 1. Admin User
        admin_user = User(
            email="admin@safetrack.com",
            hashed_password=default_pwd,
            full_name="Sarah Connor",
            role="admin",
            is_active=True
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)

        admin_emp = Employee(
            user_id=admin_user.id,
            employee_code="EMP-1001",
            first_name="Sarah",
            last_name="Connor",
            email="admin@safetrack.com",
            phone="+1 (555) 234-5678",
            job_title="EHS Director",
            department_id=ehs_dept.id,
            hire_date=date(2021, 3, 15),
            status="Active",
            emergency_contact="John Connor (+1 555-987-6543)"
        )
        db.add(admin_emp)

        # 2. Safety Officer User
        safety_user = User(
            email="safety@safetrack.com",
            hashed_password=default_pwd,
            full_name="Marcus Vance",
            role="safety_officer",
            is_active=True
        )
        db.add(safety_user)
        db.commit()
        db.refresh(safety_user)

        safety_emp = Employee(
            user_id=safety_user.id,
            employee_code="EMP-1002",
            first_name="Marcus",
            last_name="Vance",
            email="safety@safetrack.com",
            phone="+1 (555) 345-6789",
            job_title="Senior Safety Officer",
            department_id=ehs_dept.id,
            hire_date=date(2022, 6, 1),
            status="Active",
            emergency_contact="Claire Vance (+1 555-876-5432)"
        )
        db.add(safety_emp)

        # 3. Employee User
        emp_user = User(
            email="employee@safetrack.com",
            hashed_password=default_pwd,
            full_name="David Miller",
            role="employee",
            is_active=True
        )
        db.add(emp_user)
        db.commit()
        db.refresh(emp_user)

        emp_profile = Employee(
            user_id=emp_user.id,
            employee_code="EMP-1003",
            first_name="David",
            last_name="Miller",
            email="employee@safetrack.com",
            phone="+1 (555) 456-7890",
            job_title="Production Line Lead",
            department_id=mfg_dept.id,
            hire_date=date(2023, 1, 10),
            status="Active",
            emergency_contact="Emily Miller (+1 555-765-4321)"
        )
        db.add(emp_profile)

        # Extra Staff Members
        extra_employees_data = [
            ("Alex", "Rivera", "alex.rivera@safetrack.com", "Chemical Handler", chem_dept.id, "EMP-1004"),
            ("Priya", "Patel", "priya.patel@safetrack.com", "Forklift Specialist", whs_dept.id, "EMP-1005"),
            ("Carlos", "Santana", "carlos.santana@safetrack.com", "Electrical Systems Tech", eng_dept.id, "EMP-1006"),
            ("Jessica", "Taylor", "jessica.taylor@safetrack.com", "Assembly Line Tech", mfg_dept.id, "EMP-1007"),
            ("Michael", "Chang", "michael.chang@safetrack.com", "Lab Chemist", chem_dept.id, "EMP-1008"),
            ("Samantha", "Fox", "samantha.fox@safetrack.com", "Inventory Controller", whs_dept.id, "EMP-1009"),
            ("Kevin", "O'Connor", "kevin.oconnor@safetrack.com", "HVAC / Tooling Specialist", eng_dept.id, "EMP-1010"),
        ]

        created_extra_emps = []
        for fn, ln, em, jt, did, code in extra_employees_data:
            usr = User(
                email=em,
                hashed_password=default_pwd,
                full_name=f"{fn} {ln}",
                role="employee",
                is_active=True
            )
            db.add(usr)
            db.flush()

            e = Employee(
                user_id=usr.id,
                employee_code=code,
                first_name=fn,
                last_name=ln,
                email=em,
                phone="+1 (555) 000-1122",
                job_title=jt,
                department_id=did,
                hire_date=date(2023, 5, 20),
                status="Active",
                emergency_contact="Contact (+1 555-000-9999)"
            )
            db.add(e)
            created_extra_emps.append(e)

        db.commit()
        all_employees = [admin_emp, safety_emp, emp_profile] + created_extra_emps

        print("Seeding training programs...")
        programs_data = [
            TrainingProgram(
                code="TRN-001",
                title="OSHA General Workplace Safety & Hazard Communication",
                description="Comprehensive fundamentals covering hazard recognition, OSHA rights, PPE mandates, and standard operating safety.",
                category="OSHA General",
                duration_hours=2.0,
                validity_months=12,
                is_mandatory=True,
                target_departments="All"
            ),
            TrainingProgram(
                code="TRN-002",
                title="Chemical Spill Response & Safety Data Sheets (SDS)",
                description="Safe chemical handling protocols, secondary containment, emergency shower usage, and neutralizing toxic leaks.",
                category="Hazardous Materials",
                duration_hours=3.0,
                validity_months=6,
                is_mandatory=True,
                target_departments="Chemical Processing & Lab, Manufacturing & Assembly"
            ),
            TrainingProgram(
                code="TRN-003",
                title="Fire Prevention, Extinguisher Operation & Evacuation",
                description="Live PASS extinguisher drills, fire suppression panel awareness, and floor warden evacuation procedures.",
                category="Fire Safety",
                duration_hours=1.5,
                validity_months=12,
                is_mandatory=True,
                target_departments="All"
            ),
            TrainingProgram(
                code="TRN-004",
                title="Forklift & Powered Industrial Truck Safety",
                description="Pre-shift mechanical inspections, mast load capacities, pedestrian zone protocols, and blind corner horn alerts.",
                category="Equipment Safety",
                duration_hours=4.0,
                validity_months=24,
                is_mandatory=False,
                target_departments="Warehouse & Logistics"
            ),
            TrainingProgram(
                code="TRN-005",
                title="Lockout / Tagout (LOTO) & High-Voltage Isolation",
                description="Control of hazardous energy during equipment servicing, lockout padlocks, tag attachment, and zero energy verification.",
                category="Electrical & Energy",
                duration_hours=2.5,
                validity_months=12,
                is_mandatory=True,
                target_departments="Maintenance & Engineering, Manufacturing & Assembly"
            ),
            TrainingProgram(
                code="TRN-006",
                title="Ergonomics & Repetitive Strain Prevention in Production",
                description="Correct lifting postures, workstation adjustment, anti-fatigue matting usage, and proactive muscle strain mitigation.",
                category="Ergonomics",
                duration_hours=1.0,
                validity_months=12,
                is_mandatory=False,
                target_departments="Manufacturing & Assembly, Warehouse & Logistics"
            ),
        ]
        db.add_all(programs_data)
        db.commit()
        for p in programs_data:
            db.refresh(p)

        print("Seeding training records...")
        today = date.today()
        # Seed records for employees in various states: Completed, In Progress, Overdue, Expired, Not Started
        training_records_data = [
            # David Miller (Employee Demo)
            TrainingRecord(program_id=programs_data[0].id, employee_id=emp_profile.id, status="Completed", completion_percentage=100, score=96.0, assigned_date=today - timedelta(days=60), due_date=today - timedelta(days=30), completed_date=today - timedelta(days=45), expiry_date=today + timedelta(days=320), certificate_url="https://cert.safetrack.internal/TRN-001-EMP1003.pdf", verified_by_id=safety_user.id),
            TrainingRecord(program_id=programs_data[1].id, employee_id=emp_profile.id, status="In Progress", completion_percentage=65, assigned_date=today - timedelta(days=20), due_date=today + timedelta(days=10)),
            TrainingRecord(program_id=programs_data[2].id, employee_id=emp_profile.id, status="Completed", completion_percentage=100, score=100.0, assigned_date=today - timedelta(days=90), due_date=today - timedelta(days=60), completed_date=today - timedelta(days=80), expiry_date=today + timedelta(days=285), certificate_url="https://cert.safetrack.internal/TRN-003-EMP1003.pdf", verified_by_id=safety_user.id),
            TrainingRecord(program_id=programs_data[4].id, employee_id=emp_profile.id, status="Not Started", completion_percentage=0, assigned_date=today - timedelta(days=5), due_date=today + timedelta(days=25)),

            # Alex Rivera (Chem Handler)
            TrainingRecord(program_id=programs_data[1].id, employee_id=created_extra_emps[0].id, status="Completed", completion_percentage=100, score=98.0, assigned_date=today - timedelta(days=120), due_date=today - timedelta(days=90), completed_date=today - timedelta(days=110), expiry_date=today + timedelta(days=70), certificate_url="https://cert.safetrack.internal/TRN-002-EMP1004.pdf", verified_by_id=safety_user.id),
            TrainingRecord(program_id=programs_data[0].id, employee_id=created_extra_emps[0].id, status="Completed", completion_percentage=100, score=92.0, assigned_date=today - timedelta(days=150), due_date=today - timedelta(days=120), completed_date=today - timedelta(days=140), expiry_date=today + timedelta(days=225)),

            # Priya Patel (Forklift)
            TrainingRecord(program_id=programs_data[3].id, employee_id=created_extra_emps[1].id, status="Completed", completion_percentage=100, score=100.0, assigned_date=today - timedelta(days=200), due_date=today - timedelta(days=170), completed_date=today - timedelta(days=190), expiry_date=today + timedelta(days=540)),
            TrainingRecord(program_id=programs_data[0].id, employee_id=created_extra_emps[1].id, status="Overdue", completion_percentage=20, assigned_date=today - timedelta(days=45), due_date=today - timedelta(days=5)),

            # Carlos Santana (Electrical)
            TrainingRecord(program_id=programs_data[4].id, employee_id=created_extra_emps[2].id, status="Completed", completion_percentage=100, score=95.0, assigned_date=today - timedelta(days=180), due_date=today - timedelta(days=150), completed_date=today - timedelta(days=175), expiry_date=today + timedelta(days=190)),
            TrainingRecord(program_id=programs_data[0].id, employee_id=created_extra_emps[2].id, status="Expired", completion_percentage=100, score=90.0, assigned_date=today - timedelta(days=400), due_date=today - timedelta(days=370), completed_date=today - timedelta(days=390), expiry_date=today - timedelta(days=25)),

            # Jessica Taylor (Assembly)
            TrainingRecord(program_id=programs_data[5].id, employee_id=created_extra_emps[3].id, status="Completed", completion_percentage=100, score=94.0, assigned_date=today - timedelta(days=40), due_date=today - timedelta(days=10), completed_date=today - timedelta(days=35), expiry_date=today + timedelta(days=330)),
            TrainingRecord(program_id=programs_data[0].id, employee_id=created_extra_emps[3].id, status="In Progress", completion_percentage=50, assigned_date=today - timedelta(days=15), due_date=today + timedelta(days=15)),
        ]
        db.add_all(training_records_data)
        db.commit()

        print("Seeding hazard reports...")
        hazards_data = [
            HazardReport(
                hazard_code="HAZ-2026-0001",
                title="Hydraulic Fluid Leak Near Conveyor B-4",
                description="Noticeable pool of pressurized hydraulic oil leaking from an unseated hose connector onto the walkway next to Assembly Line 2. Severe slip and skid hazard.",
                category="Slip/Trip/Fall",
                location="Building A - Assembly Line 2",
                severity="High",
                status="In Progress",
                reported_by_id=emp_user.id,
                assigned_to_id=safety_user.id,
                department_id=mfg_dept.id,
                reported_at=datetime.now(timezone.utc) - timedelta(days=2, hours=4)
            ),
            HazardReport(
                hazard_code="HAZ-2026-0002",
                title="Unlabeled Chemical Carboys in Acid Storage Room",
                description="Three 20-liter secondary containers stored on Shelf 4 lack GHS hazard pictograms and chemical identifier labels, violating OSHA HazCom protocols.",
                category="Chemical",
                location="Facility B - Acid Storage Bay 2",
                severity="Critical",
                status="Open",
                reported_by_id=admin_user.id,
                assigned_to_id=safety_user.id,
                department_id=chem_dept.id,
                reported_at=datetime.now(timezone.utc) - timedelta(days=1, hours=2)
            ),
            HazardReport(
                hazard_code="HAZ-2026-0003",
                title="Blocked Emergency Fire Exit Door by Staged Pallets",
                description="Overhead loading pallets stacked 8 feet high are directly obstructing South Emergency Exit #3 in the loading bay.",
                category="Fire Safety",
                location="Distribution Hub C - Bay 6",
                severity="High",
                status="Resolved",
                resolution_notes="Pallets immediately relocated by warehouse staff to designated racking. Floor markings repainted and barrier chains verified.",
                resolved_at=datetime.now(timezone.utc) - timedelta(days=3),
                reported_by_id=emp_user.id,
                assigned_to_id=safety_user.id,
                department_id=whs_dept.id,
                reported_at=datetime.now(timezone.utc) - timedelta(days=4)
            ),
            HazardReport(
                hazard_code="HAZ-2026-0004",
                title="Damaged Conduit and Exposed 480V Cable",
                description="Conduit casing on CNC Milling Unit 14 cracked after accidental cart impact, exposing inner high-voltage insulation.",
                category="Electrical",
                location="Utility Block D - Workshop 1",
                severity="Critical",
                status="Under Review",
                reported_by_id=emp_user.id,
                assigned_to_id=safety_user.id,
                department_id=eng_dept.id,
                reported_at=datetime.now(timezone.utc) - timedelta(hours=6)
            ),
            HazardReport(
                hazard_code="HAZ-2026-0005",
                title="Missing Safety Guard on Stamping Press Machine 3",
                description="Interlock safety mesh guard was removed during maintenance swap and not reinstalled prior to operational run.",
                category="Machinery",
                location="Building A - Press Zone 1",
                severity="High",
                status="Closed",
                resolution_notes="Machine tagged out, interlocking guard replaced, and pre-start checklist updated.",
                resolved_at=datetime.now(timezone.utc) - timedelta(days=8),
                reported_by_id=admin_user.id,
                assigned_to_id=safety_user.id,
                department_id=mfg_dept.id,
                reported_at=datetime.now(timezone.utc) - timedelta(days=10)
            ),
            HazardReport(
                hazard_code="HAZ-2026-0006",
                title="Inadequate Lighting in Chemical Drum Yard",
                description="Two high-bay floodlights have burned out, resulting in dark blind spots during night transfer operations.",
                category="Environmental",
                location="Facility B - Exterior Drum Yard",
                severity="Low",
                status="Open",
                reported_by_id=emp_user.id,
                assigned_to_id=safety_user.id,
                department_id=chem_dept.id,
                reported_at=datetime.now(timezone.utc) - timedelta(days=3)
            )
        ]
        db.add_all(hazards_data)
        db.commit()
        for h in hazards_data:
            db.refresh(h)

        print("Seeding incident reports...")
        incidents_data = [
            IncidentReport(
                incident_code="INC-2026-0001",
                title="First-Aid Laceration While Unpacking Metal Sheeting",
                description="Employee sustained a 2-inch superficial laceration on left forearm when sharp burr on stainless steel sheet caught cuff while wearing standard fabric gloves.",
                incident_type="Injury",
                severity="Minor",
                location="Building A - Raw Material Unloading",
                incident_date=datetime.now(timezone.utc) - timedelta(days=5, hours=3),
                people_involved="David Miller, Lead Handler; Jessica Taylor, Witness",
                root_cause="Improper PPE glove selection for sharp-edge sheet metal handling. Kevlar cut-resistant gloves were not utilized.",
                immediate_action="First-aid cleansing and dressing applied immediately at on-site medical bay. Work stopped to replace all gloves in the station with Level 5 ANSI cut-resistant gloves.",
                status="Action Required",
                reported_by_id=emp_user.id,
                assigned_officer_id=safety_user.id,
                department_id=mfg_dept.id,
                investigation_notes="Root Cause Analysis conducted. PPE matrix updated to require Level 5 gloves during all raw sheet handling."
            ),
            IncidentReport(
                incident_code="INC-2026-0002",
                title="Near Miss: Forklift Turn at Staging Aisle Corner",
                description="Electric forklift almost collided with pedestrian engineer stepping into aisle without looking; forklift operator braked hard, causing two empty totes to slide off.",
                incident_type="Near Miss",
                severity="Moderate",
                location="Distribution Hub C - Main Cross Aisle",
                incident_date=datetime.now(timezone.utc) - timedelta(days=9, hours=5),
                people_involved="Priya Patel (Driver), Carlos Santana (Pedestrian)",
                root_cause="Convex safety mirror at intersection was knocked out of alignment; horn was not sounded before entering blind intersection.",
                immediate_action="Convex mirror realigned and tightened. Toolbox talk conducted with all warehouse drivers on horn sounding mandates.",
                status="Resolved",
                resolved_at=datetime.now(timezone.utc) - timedelta(days=6),
                reported_by_id=safety_user.id,
                assigned_officer_id=safety_user.id,
                department_id=whs_dept.id,
                investigation_notes="Investigation closed after safety gate installation and speed bump addition."
            ),
            IncidentReport(
                incident_code="INC-2026-0003",
                title="Chemical Vapour Scrubber Sensor Trip",
                description="Scrubber exhaust sensor tripped after solvent exhaust duct damper momentarily stuck closed during batch reaction heating cycle.",
                incident_type="Equipment Failure",
                severity="Moderate",
                location="Facility B - Reactor Suite 3",
                incident_date=datetime.now(timezone.utc) - timedelta(days=14),
                people_involved="Alex Rivera, Michael Chang",
                root_cause="Pneumatic actuator valve seal dried out causing mechanical sticking.",
                immediate_action="Secondary backup scrubber auto-engaged. Damper manually lubricated and actuated.",
                status="Closed",
                resolved_at=datetime.now(timezone.utc) - timedelta(days=12),
                reported_by_id=admin_user.id,
                assigned_officer_id=safety_user.id,
                department_id=chem_dept.id,
                investigation_notes="Preventive maintenance schedule revised from semi-annual to bi-monthly for all scrubber dampers."
            ),
            IncidentReport(
                incident_code="INC-2026-0004",
                title="Operator Riding Electric Pallet Jack Standing on Forks",
                description="Contract worker observed riding on pallet jack forks instead of operator platform during shift transition.",
                incident_type="Unsafe Behavior",
                severity="Minor",
                location="Distribution Hub C - Staging Area",
                incident_date=datetime.now(timezone.utc) - timedelta(days=2),
                people_involved="Contract Worker (Logistics)",
                root_cause="Lack of safety orientation and disregard of equipment usage guidelines.",
                immediate_action="Worker stopped immediately and retrained on powered pallet jack safe operating standards.",
                status="Investigating",
                reported_by_id=safety_user.id,
                assigned_officer_id=safety_user.id,
                department_id=whs_dept.id
            )
        ]
        db.add_all(incidents_data)
        db.commit()
        for inc in incidents_data:
            db.refresh(inc)

        print("Seeding corrective actions...")
        actions_data = [
            CorrectiveAction(
                action_code="ACT-2026-0001",
                title="Replace Hydraulic Line & Inspect B-4 Gaskets",
                description="Install high-pressure braided replacement hose on Assembly Line 2 and perform pressure leak test.",
                hazard_id=hazards_data[0].id,
                assigned_to_id=safety_user.id,
                assigned_by_id=admin_user.id,
                priority="High",
                status="In Progress",
                due_date=today + timedelta(days=2)
            ),
            CorrectiveAction(
                action_code="ACT-2026-0002",
                title="GHS Chemical Label Audit & Relabeling",
                description="Inspect every container in Acid Storage Bay 2, print GHS secondary container labels, and verify SDS binder compliance.",
                hazard_id=hazards_data[1].id,
                assigned_to_id=emp_user.id,
                assigned_by_id=safety_user.id,
                priority="Critical",
                status="Pending",
                due_date=today + timedelta(days=1)
            ),
            CorrectiveAction(
                action_code="ACT-2026-0003",
                title="Install Floor-Mounted Safety Bollards & Sensor Gate",
                description="Mount steel bollards and install automated audible warning light at Main Cross Aisle intersection.",
                incident_id=incidents_data[1].id,
                assigned_to_id=safety_user.id,
                assigned_by_id=admin_user.id,
                priority="High",
                status="Completed",
                due_date=today - timedelta(days=3),
                completed_at=datetime.now(timezone.utc) - timedelta(days=4),
                completion_notes="Bollards installed and amber beacon tested successfully."
            ),
            CorrectiveAction(
                action_code="ACT-2026-0004",
                title="Procure Level 5 ANSI Cut-Resistant Glove Inventory",
                description="Stock 50 pairs of high-dexterity Kevlar cut gloves at Raw Material Receiving and conduct mandatory fitting.",
                incident_id=incidents_data[0].id,
                assigned_to_id=emp_user.id,
                assigned_by_id=safety_user.id,
                priority="Medium",
                status="Pending",
                due_date=today - timedelta(days=1)  # Intentional Overdue sample action
            ),
            CorrectiveAction(
                action_code="ACT-2026-0005",
                title="Repair CNC 480V Conduit & Ground Fault Test",
                description="Re-enclose wiring in rigid metal conduit and test electrical ground resistance.",
                hazard_id=hazards_data[3].id,
                assigned_to_id=safety_user.id,
                assigned_by_id=admin_user.id,
                priority="Critical",
                status="In Progress",
                due_date=today + timedelta(days=1)
            )
        ]
        db.add_all(actions_data)
        db.commit()

        print("Seeding notifications...")
        notifications_data = [
            Notification(user_id=safety_user.id, title="Critical Hazard Reported", message="HAZ-2026-0002 (Unlabeled Chemical Carboys) requires immediate review.", type="danger", link="/hazards", is_read=False),
            Notification(user_id=emp_user.id, title="Corrective Action Assigned", message="You have been assigned action ACT-2026-0002 for chemical relabeling.", type="warning", link="/actions", is_read=False),
            Notification(user_id=emp_user.id, title="Training Due Reminder", message="Chemical Spill Response (TRN-002) is due in 10 days.", type="info", link="/trainings", is_read=False),
            Notification(user_id=admin_user.id, title="Monthly Compliance Report Ready", message="SafeTrack calculated 89.2% overall compliance across 5 departments.", type="success", link="/compliance", is_read=True),
        ]
        db.add_all(notifications_data)
        db.commit()

        print("Seeding audit logs...")
        audit_logs_data = [
            AuditLog(user_id=admin_user.id, user_email=admin_user.email, action="SYSTEM_INIT", entity_type="System", entity_id="1", details="System initialized with enterprise baseline configuration.", ip_address="127.0.0.1"),
            AuditLog(user_id=emp_user.id, user_email=emp_user.email, action="CREATE", entity_type="Hazard", entity_id="1", details="Hazard HAZ-2026-0001 reported by David Miller", ip_address="192.168.1.45"),
            AuditLog(user_id=safety_user.id, user_email=safety_user.email, action="STATUS_CHANGE", entity_type="Hazard", entity_id="3", details="Hazard HAZ-2026-0003 status changed to Resolved", ip_address="192.168.1.12"),
            AuditLog(user_id=safety_user.id, user_email=safety_user.email, action="CREATE", entity_type="Action", entity_id="1", details="Created corrective action ACT-2026-0001", ip_address="192.168.1.12"),
            AuditLog(user_id=emp_user.id, user_email=emp_user.email, action="COMPLETE_TRAINING", entity_type="TrainingRecord", entity_id="1", details="Completed TRN-001 OSHA General Safety with 96% score", ip_address="192.168.1.45"),
        ]
        db.add_all(audit_logs_data)
        db.commit()

        print("Successfully seeded all database tables with realistic demo data!")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()

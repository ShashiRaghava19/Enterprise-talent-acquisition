package com.enterprise.application.service;

import com.enterprise.application.entity.Application;
import com.enterprise.application.repository.ApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    public Application createApplication(Application application) {
        if (applicationRepository.existsByCandidateIdAndJobId(application.getCandidateId(), application.getJobId())) {
            throw new RuntimeException("Candidate has already applied for this job requisition.");
        }
        return applicationRepository.save(application);
    }

    public List<Application> getAllApplications() {
        return applicationRepository.findAll();
    }

    public Application getApplicationById(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found with ID: " + id));
    }

    public List<Application> getApplicationsByCandidateId(Long candidateId) {
        return applicationRepository.findByCandidateId(candidateId);
    }

    public List<Application> getApplicationsByJobId(Long jobId) {
        return applicationRepository.findByJobId(jobId);
    }

    public Application updateStatus(Long id, String status) {
        Application app = getApplicationById(id);
        app.setStatus(status);
        return applicationRepository.save(app);
    }

    public Application assignRecruiter(Long id, Long recruiterId, String recruiterName) {
        Application app = getApplicationById(id);
        app.setRecruiterId(recruiterId);
        app.setRecruiterName(recruiterName);
        return applicationRepository.save(app);
    }
}
